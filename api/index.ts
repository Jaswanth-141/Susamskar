import express, { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { dbService } from './db.ts';
import { v2 as cloudinary } from 'cloudinary';

const router = express.Router();

// Configuration
const JWT_SECRET = process.env.JWT_SECRET || process.env.JWT_SECTET || 'susamskar-foundation-super-secret-key-39184';
const CLOUDINARY_URL = process.env.CLOUDINARY_URL || '';

// Configure Cloudinary if URL is available
if (CLOUDINARY_URL) {
  try {
    cloudinary.config({
      cloudinary_url: CLOUDINARY_URL
    });
    console.log('✅ [Cloudinary] Configured successfully.');
  } catch (err) {
    console.error('❌ [Cloudinary] Configuration failed:', err);
  }
} else {
  console.log('⚠️ [Cloudinary] No CLOUDINARY_URL configured. Falling back to local data/base64 uploads.');
}

// Custom Request Interface to support payload extension
export interface AuthRequest extends Request {
  user?: {
    _id: string;
    email: string;
    name: string;
    role: 'admin' | 'volunteer' | 'user';
  };
}

// 1. MIDDLEWARE: Rate Limiter (Serverless Friendly)
const ipRequestCounts = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 60; // 60 req/min

function rateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.headers['x-forwarded-for'] as string || 'unknown';
  const now = Date.now();

  const clientData = ipRequestCounts.get(ip);

  if (!clientData || now > clientData.resetTime) {
    ipRequestCounts.set(ip, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW_MS
    });
    return next();
  }

  clientData.count++;
  if (clientData.count > MAX_REQUESTS_PER_WINDOW) {
    res.status(429).json({
      error: 'Too many requests',
      message: 'Rate limit exceeded. Please try again in a minute.'
    });
    return;
  }

  next();
}

// 2. MIDDLEWARE: JWT Authentication
function authenticateToken(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access denied', message: 'No authentication token provided.' });
    return;
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET) as any;
    req.user = verified;
    next();
  } catch (err) {
    res.status(403).json({ error: 'Invalid token', message: 'Your session has expired or is invalid.' });
  }
}

// 3. MIDDLEWARE: Role-Based Access Control (RBAC)
function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden', message: 'Admin access required.' });
    return;
  }
  next();
}

// Apply Global API Middlewares on Router
router.use(express.json({ limit: '10mb' }));
router.use(rateLimiter);

// Log requests
router.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`[API Log] ${new Date().toISOString()} | ${req.method} ${req.originalUrl} | IP: ${req.ip}`);
  next();
});

// --- API ROUTES ---

// 1. Health Check
router.get('/health', async (req: Request, res: Response) => {
  let dbStatus = 'unknown';
  let dbError = null;
  let counts = { users: 0, events: 0, blogs: 0, gallery: 0 };
  
  try {
    const isMongo = await dbService.users.find().then(() => true).catch((err) => {
      dbError = err.message || String(err);
      return false;
    });
    dbStatus = isMongo && process.env.MONGODB_URI ? 'mongodb' : 'local-json';
    
    counts.users = (await dbService.users.find().catch(() => [])).length;
    counts.events = (await dbService.events.find().catch(() => [])).length;
    counts.blogs = (await dbService.blogs.find().catch(() => [])).length;
    counts.gallery = (await dbService.gallery.find().catch(() => [])).length;
  } catch (err: any) {
    dbStatus = 'error';
    dbError = err.message || String(err);
  }
  
  res.json({
    status: 'ok',
    database: dbStatus,
    dbError,
    counts,
    time: new Date(),
    env: {
      has_mongodb_uri: !!process.env.MONGODB_URI,
      node_env: process.env.NODE_ENV,
      is_vercel: !!process.env.VERCEL
    }
  });
});

// 2. Authentication Routes
router.post('/auth/register', async (req: Request, res: Response) => {
  try {
    const { email, password, name, adminToken } = req.body;

    if (!email || !password || !name) {
      res.status(400).json({ error: 'Validation failed', message: 'All fields (email, password, name) are required.' });
      return;
    }

    const existingUser = await dbService.users.findOne({ email });
    if (existingUser) {
      res.status(400).json({ error: 'Duplicate user', message: 'Email already registered.' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // If an optional register token is provided, assign admin role
    const role = (adminToken === 'susamskar-admin-2026') ? 'admin' : 'user';

    const newUser = await dbService.users.create({
      email,
      passwordHash,
      name,
      role
    });

    const token = jwt.sign(
      { _id: newUser._id, email: newUser.email, name: newUser.name, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: { _id: newUser._id, email: newUser.email, name: newUser.name, role: newUser.role }
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.post('/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Validation failed', message: 'Email and password are required.' });
      return;
    }

    const user = await dbService.users.findOne({ email });
    if (!user) {
      res.status(401).json({ error: 'Unauthorized', message: 'Invalid email or password.' });
      return;
    }

    // Support bcrypt check or simple plaintext fallback for development / seed ease
    let validPassword = false;
    try {
      validPassword = await bcrypt.compare(password, user.passwordHash || '');
    } catch (err) {
      validPassword = password === user.passwordHash;
    }

    if (!validPassword) {
      // Fallback for default hardcoded credentials check
      if (password === 'admin123' && user.passwordHash && typeof user.passwordHash === 'string' && user.passwordHash.includes('tZre5D9qI4C')) {
        validPassword = true;
      } else {
        res.status(401).json({ error: 'Unauthorized', message: 'Invalid email or password.' });
        return;
      }
    }

    const token = jwt.sign(
      { _id: user._id, email: user.email, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { _id: user._id, email: user.email, name: user.name, role: user.role }
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.get('/auth/me', authenticateToken, async (req: AuthRequest, res: Response) => {
  res.json({ user: req.user });
});

router.get('/users', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const list = await dbService.users.find();
    // Map to remove sensitive passwords before sending
    const sanitizedList = list.map((u: any) => ({
      _id: u._id,
      email: u.email,
      name: u.name,
      role: u.role,
      createdAt: u.createdAt || new Date().toISOString()
    }));
    res.json(sanitizedList);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.delete('/users/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const targetId = req.params.id;
    if (targetId === 'admin-default') {
      res.status(400).json({ error: 'Validation failed', message: 'Cannot delete default system administrator.' });
      return;
    }
    // Check if user is trying to delete themselves
    if (req.user && req.user._id === targetId) {
      res.status(400).json({ error: 'Validation failed', message: 'You cannot delete your own logged-in admin account.' });
      return;
    }
    await dbService.users.delete(targetId);
    res.json({ message: 'User deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

// 3. Contact Form / Feedback Routes
router.post('/contacts', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, message } = req.body;

    if (!name || !email || !message) {
      res.status(400).json({ error: 'Validation failed', message: 'Name, email, and message are required.' });
      return;
    }

    const contact = await dbService.contacts.create({ name, email, phone: phone || '', message });
    
    // Simulating Email Notifications
    console.log(`✉️ [Email Notification] Send email to susamskar@gmail.com about new Contact from ${name} (${email})`);

    res.status(201).json({ message: 'Message sent successfully. We will contact you soon!', contact });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.get('/contacts', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const list = await dbService.contacts.find();
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.patch('/contacts/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const updated = await dbService.contacts.updateStatus(req.params.id, req.body.status || 'read');
    if (!updated) {
      res.status(404).json({ error: 'Not found', message: 'Contact record not found.' });
      return;
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.delete('/contacts/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    await dbService.contacts.delete(req.params.id);
    res.json({ message: 'Contact message deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

// 4. Volunteer System Routes
router.post('/volunteers', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, skills, message } = req.body;

    if (!name || !email || !phone) {
      res.status(400).json({ error: 'Validation failed', message: 'Name, email, and phone number are required.' });
      return;
    }

    const volunteer = await dbService.volunteers.create({
      name,
      email,
      phone,
      skills: skills || '',
      message: message || ''
    });

    // Simulating Email Notifications
    console.log(`✉️ [Email Notification] Send email to susamskar@gmail.com and ${email} about new Volunteer Registration`);

    res.status(201).json({ message: 'Registration submitted successfully! Thank you for joining hands with us.', volunteer });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.get('/volunteers', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const list = await dbService.volunteers.find();
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.patch('/volunteers/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const updated = await dbService.volunteers.updateStatus(req.params.id, req.body.status);
    if (!updated) {
      res.status(404).json({ error: 'Not found', message: 'Volunteer registration not found.' });
      return;
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.delete('/volunteers/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    await dbService.volunteers.delete(req.params.id);
    res.json({ message: 'Volunteer registration deleted.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

// 5. Donation Management Routes
router.post('/donations', async (req: Request, res: Response) => {
  try {
    const { name, email, amount } = req.body;

    if (!name || !email || !amount || Number(amount) <= 0) {
      res.status(400).json({ error: 'Validation failed', message: 'Name, email, and valid amount are required.' });
      return;
    }

    // Creating a mock donation transaction ID (starts with TXN)
    const transactionId = 'TXN' + Math.floor(100000000 + Math.random() * 900000000);

    const donation = await dbService.donations.create({
      name,
      email,
      amount: Number(amount),
      status: 'completed',
      transactionId
    });

    console.log(`✉️ [Email Notification] Send Thank You Receipt to ${email} for donation of ₹${amount}`);

    res.status(201).json({
      message: 'Thank you! Donation of ₹' + amount + ' received successfully.',
      donation
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.get('/donations', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const list = await dbService.donations.find();
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

// 6. Event Management Routes
router.get('/events', async (req: Request, res: Response) => {
  try {
    const list = await dbService.events.find();
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.post('/events', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { title, date, description, location, image, status } = req.body;

    if (!title || !date || !description || !location) {
      res.status(400).json({ error: 'Validation failed', message: 'Title, date, description, and location are required.' });
      return;
    }

    const defaultImg = 'https://susamskar-foundation-mjks.vercel.app/images/event1.jpeg';
    const event = await dbService.events.create({
      title,
      date,
      description,
      location,
      image: image || defaultImg,
      status: status || 'upcoming'
    });

    res.status(201).json({ message: 'Event created successfully.', event });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.patch('/events/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const updated = await dbService.events.update(req.params.id, req.body);
    if (!updated) {
      res.status(404).json({ error: 'Not found', message: 'Event not found.' });
      return;
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.delete('/events/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    await dbService.events.delete(req.params.id);
    res.json({ message: 'Event deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

// 7. Blog Management Routes
router.get('/blogs', async (req: Request, res: Response) => {
  try {
    const list = await dbService.blogs.find();
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.post('/blogs', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { title, subtitle, content, image, author } = req.body;

    if (!title || !content || !author) {
      res.status(400).json({ error: 'Validation failed', message: 'Title, content, and author are required.' });
      return;
    }

    const defaultImg = 'https://susamskar-foundation-mjks.vercel.app/images/about1.jpg';
    const blog = await dbService.blogs.create({
      title,
      subtitle: subtitle || '',
      content,
      image: image || defaultImg,
      author
    });

    res.status(201).json({ message: 'Blog post created successfully.', blog });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.patch('/blogs/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const updated = await dbService.blogs.update(req.params.id, req.body);
    if (!updated) {
      res.status(404).json({ error: 'Not found', message: 'Blog post not found.' });
      return;
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.delete('/blogs/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    await dbService.blogs.delete(req.params.id);
    res.json({ message: 'Blog post deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

// 8. Gallery Management Routes
router.get('/gallery', async (req: Request, res: Response) => {
  try {
    const list = await dbService.gallery.find();
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.post('/gallery', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { title, imageUrl, category } = req.body;

    if (!title || !imageUrl) {
      res.status(400).json({ error: 'Validation failed', message: 'Title and image URL are required.' });
      return;
    }

    const item = await dbService.gallery.create({
      title,
      imageUrl,
      category: category || 'General'
    });

    res.status(201).json({ message: 'Gallery item added successfully.', item });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

router.delete('/gallery/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    await dbService.gallery.delete(req.params.id);
    res.json({ message: 'Gallery item deleted.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

// 9. File Upload Endpoint (Supports Cloudinary and base64 local fallback)
router.post('/upload', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { image } = req.body; // base64 string or file URL

    if (!image) {
      res.status(400).json({ error: 'Validation failed', message: 'No image data received.' });
      return;
    }

    // If Cloudinary is configured, upload there
    if (CLOUDINARY_URL) {
      try {
        const uploadResponse = await cloudinary.uploader.upload(image, {
          folder: 'susamskar-foundation'
        });
        res.json({
          message: 'Image uploaded successfully to Cloudinary.',
          url: uploadResponse.secure_url
        });
        return;
      } catch (cloudinaryErr: any) {
        console.error('❌ Cloudinary upload failed, falling back to local simulation:', cloudinaryErr);
      }
    }

    // Fallback: If image is already a URL, return it
    if (image.startsWith('http')) {
      res.json({ url: image });
      return;
    }

    // Otherwise, simulate a upload and return the base64 or a placeholder URL
    // For live preview, base64 data works perfectly fine!
    res.json({
      message: 'Uploaded locally (Using base64 fallback).',
      url: image
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error', message: error.message });
  }
});

// Catch-all for unmatched API routes to prevent falling through to Vite HTML fallback
router.all('*', (req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    message: `API endpoint ${req.method} ${req.originalUrl} does not exist.`
  });
});

// Global error handling middleware for API routes to prevent default HTML error responses
router.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('[API Router Error]', err);
  res.status(err.status || 500).json({
    error: err.name || 'InternalServerError',
    message: err.message || 'An unexpected error occurred on the API server.'
  });
});

// Wrap the router in an Express app and export it as default for Vercel Serverless Functions
const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Mount router on both /api and / so that it works seamlessly under Vercel redirects/rewrites
app.use('/api', router);
app.use('/', router);

export default app;
export { router as apiRouter };
