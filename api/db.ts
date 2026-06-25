import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

// Load environment variables
const MONGODB_URI = process.env.MONGODB_URI || '';
const isProduction = process.env.NODE_ENV === 'production';
const isVercel = !!process.env.VERCEL;

// Path for local persistent storage in development / container environment
const LOCAL_DB_DIR = isVercel ? '/tmp' : path.join(process.cwd(), 'data');
const LOCAL_DB_PATH = path.join(LOCAL_DB_DIR, 'db.json');

// Interface for database structure
export interface User {
  _id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: 'admin' | 'volunteer' | 'user';
  createdAt: string;
}

export interface Volunteer {
  _id: string;
  name: string;
  email: string;
  phone: string;
  skills: string;
  message: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Contact {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: 'unread' | 'read';
  createdAt: string;
}

export interface Donation {
  _id: string;
  name: string;
  email: string;
  amount: number;
  status: 'pending' | 'completed';
  transactionId: string;
  createdAt: string;
}

export interface Event {
  _id: string;
  title: string;
  date: string; // ISO string or simple date string
  description: string;
  location: string;
  image: string;
  status: 'upcoming' | 'completed';
  createdAt: string;
}

export interface Blog {
  _id: string;
  title: string;
  subtitle: string;
  content: string;
  image: string;
  author: string;
  createdAt: string;
}

export interface GalleryItem {
  _id: string;
  title: string;
  imageUrl: string;
  category: string;
  createdAt: string;
}

interface LocalDB {
  users: User[];
  volunteers: Volunteer[];
  contacts: Contact[];
  donations: Donation[];
  events: Event[];
  blogs: Blog[];
  gallery: GalleryItem[];
}

// Initial seed data
const initialData: LocalDB = {
  users: [
    {
      _id: 'admin-default',
      email: 'admin@susamskar.org',
      // Default password is 'admin123' hashed with bcrypt (we will also support plaintext check as fallback)
      passwordHash: '$2a$10$tZre5D9qI4C/oXg707lG7uqQWbeu3nO9NCOeX1S.3b715pEa8Vn0y',
      name: 'Administrator',
      role: 'admin',
      createdAt: new Date().toISOString()
    }
  ],
  volunteers: [],
  contacts: [],
  donations: [
    {
      _id: 'don-1',
      name: 'Amit Sharma',
      email: 'amit.sharma@example.com',
      amount: 1000,
      status: 'completed',
      transactionId: 'TXN839405829',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      _id: 'don-2',
      name: 'Priya Patel',
      email: 'priya@example.com',
      amount: 5000,
      status: 'completed',
      transactionId: 'TXN102948573',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  events: [
    {
      _id: 'ev-1',
      title: 'Awakening Values',
      date: '2026-06-12',
      description: 'A Special Class for KV Students. Instilling essential life skills through storytelling, reflection, and fun activities.',
      location: 'Kendriya Vidyalaya, Salt Lake, Kolkata, India',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/event1.jpeg',
      status: 'completed',
      createdAt: new Date().toISOString()
    },
    {
      _id: 'ev-2',
      title: 'Rekindling Hearts',
      date: '2026-06-20',
      description: 'A value-based experiential session to help students connect with themselves and grow with resilience, empathy, and clarity.',
      location: 'Kendriya Vidyalaya, Kharagpur, India',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/event2.jpeg',
      status: 'completed',
      createdAt: new Date().toISOString()
    },
    {
      _id: 'ev-3',
      title: 'Inner Voice',
      date: '2026-07-06',
      description: 'A personalized counselling session for students and parents to address emotional challenges and build mental resilience.',
      location: 'DAV Model School, Medinipur, India',
      image: 'https://susamskar-foundation-mjks.vercel.app/images/event3.jpeg',
      status: 'upcoming',
      createdAt: new Date().toISOString()
    }
  ],
  blogs: [
    {
      _id: 'blog-1',
      title: 'Teaching Values in a Fast-Moving World',
      subtitle: 'Why timeless values like empathy and patience are crucial for modern child development.',
      content: `In today's fast-paced digital era, children are bombarded with information from an early age. While technical education is essential, value education acts as an anchor, helping them navigate complex emotional landscapes. 

At Susamskar Foundation, we believe that values like empathy, patience, and integrity shouldn't just be taught from books—they must be lived. Through interactive storytelling and community engagement, children learn to appreciate diverse perspectives and build deep, resilient emotional foundations.

### Key Takeaways for Parents:
1. **Model Empathy:** Children learn more from what they observe than what they are told.
2. **Encourage Reflection:** Create small daily moments for children to reflect on their choices and feelings.
3. **Praise Effort, Not Just Results:** Help children appreciate the process of learning and growing.`,
      image: 'https://susamskar-foundation-mjks.vercel.app/images/thanky.jpg',
      author: 'Dr. Nijwm Wari',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      _id: 'blog-2',
      title: 'What Children Really Learn from Us',
      subtitle: 'How kids absorb emotional intelligence, self-control, and mindfulness from daily interactions.',
      content: `It is often said that children are like sponges—they absorb everything around them. But what exactly are they absorbing during their formative years? More than our words, they are absorbing our reactions, our conflicts, and our emotional regulation.

Our 'Rekindling Hearts' initiative has shown that when educators and parents practice mindfulness and active listening, children naturally mirror these calm, focused states. Value-based education is not a separate curriculum; it is the quality of attention we bring to every interaction.`,
      image: 'https://susamskar-foundation-mjks.vercel.app/images/blog2.jpg',
      author: 'Jayati Goswami',
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      _id: 'blog-3',
      title: 'Small Moments, Big Lessons',
      subtitle: 'Short, real-life moments from Susamskar sessions highlighting the power of simple acts of kindness.',
      content: `During a recent workshop in Salt Lake, Kolkata, we observed a simple but profound moment. A student voluntarily shared their drawing supplies with a peer who had forgotten theirs, saying, 'Sharing makes our classroom happier.'

These micro-moments are the true indicators of success in value-based learning. When empathy becomes second nature, children are equipped with the social responsibility required to build a stronger, more compassionate society.`,
      image: 'https://susamskar-foundation-mjks.vercel.app/images/blog3.jpg',
      author: 'Supriya Hazra',
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  gallery: [
    {
      _id: 'g-1',
      title: 'Children Cheering in Seminar',
      imageUrl: 'https://susamskar-foundation-mjks.vercel.app/images/kids_smil.jpg',
      category: 'YEP',
      createdAt: new Date().toISOString()
    },
    {
      _id: 'g-2',
      title: 'Theatre Performance Wealthy Hearts',
      imageUrl: 'https://susamskar-foundation-mjks.vercel.app/images/wealth.jpeg',
      category: 'Arts',
      createdAt: new Date().toISOString()
    },
    {
      _id: 'g-3',
      title: 'Teachers Planning Session',
      imageUrl: 'https://susamskar-foundation-mjks.vercel.app/images/teaching.jpeg',
      category: 'Teachers',
      createdAt: new Date().toISOString()
    },
    {
      _id: 'g-4',
      title: 'Classroom Activity',
      imageUrl: 'https://susamskar-foundation-mjks.vercel.app/images/rekindling.jpg',
      category: 'Rekindling',
      createdAt: new Date().toISOString()
    },
    {
      _id: 'g-5',
      title: 'Parenting Seminar',
      imageUrl: 'https://susamskar-foundation-mjks.vercel.app/images/parenting.jpg',
      category: 'Parenting',
      createdAt: new Date().toISOString()
    },
    {
      _id: 'g-6',
      title: 'Counseling Session',
      imageUrl: 'https://susamskar-foundation-mjks.vercel.app/images/counseling.jpeg',
      category: 'Counseling',
      createdAt: new Date().toISOString()
    }
  ]
};

// Local JSON File Helper
class JSONDB {
  private data: LocalDB;

  constructor() {
    this.data = initialData;
    this.init();
  }

  private init() {
    try {
      if (!fs.existsSync(LOCAL_DB_DIR)) {
        fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
      }
      if (fs.existsSync(LOCAL_DB_PATH)) {
        const fileContent = fs.readFileSync(LOCAL_DB_PATH, 'utf-8');
        this.data = { ...initialData, ...JSON.parse(fileContent) };
      } else {
        // Look for packaged file
        const packagedPath = path.join(process.cwd(), 'data', 'db.json');
        if (fs.existsSync(packagedPath)) {
          try {
            const fileContent = fs.readFileSync(packagedPath, 'utf-8');
            this.data = { ...initialData, ...JSON.parse(fileContent) };
          } catch (e) {
            console.error('Failed to read packaged db.json:', e);
          }
        }
        this.save();
      }
    } catch (e) {
      console.error('Error initializing JSON DB:', e);
    }
  }

  private save() {
    try {
      fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving JSON DB:', e);
    }
  }

  // Generic methods
  public getCollection<K extends keyof LocalDB>(key: K): LocalDB[K] {
    this.init();
    return this.data[key];
  }

  public setCollection<K extends keyof LocalDB>(key: K, items: LocalDB[K]) {
    this.data[key] = items as any;
    this.save();
  }
}

const localDB = new JSONDB();

// Mongoose Schemas (used if MONGODB_URI is provided)
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['admin', 'volunteer', 'user'], default: 'user' }
}, { timestamps: true });

const VolunteerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  skills: { type: String },
  message: { type: String },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
}, { timestamps: true });

const ContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  message: { type: String, required: true },
  status: { type: String, enum: ['unread', 'read'], default: 'unread' }
}, { timestamps: true });

const DonationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'completed'], default: 'completed' },
  transactionId: { type: String, required: true }
}, { timestamps: true });

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  image: { type: String, required: true },
  status: { type: String, enum: ['upcoming', 'completed'], default: 'upcoming' }
}, { timestamps: true });

const BlogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subtitle: { type: String },
  content: { type: String, required: true },
  image: { type: String, required: true },
  author: { type: String, required: true }
}, { timestamps: true });

const GallerySchema = new mongoose.Schema({
  title: { type: String, required: true },
  imageUrl: { type: String, required: true },
  category: { type: String, required: true }
}, { timestamps: true });

// Models
let MUser: any;
let MVolunteer: any;
let MContact: any;
let MDonation: any;
let MEvent: any;
let MBlog: any;
let MGallery: any;

let mongoConnected = false;
let lastConnectionAttempt = 0;
const CONNECTION_COOLDOWN_MS = 60000; // Do not attempt to reconnect for 1 minute if failed

export async function connectDB() {
  if (mongoConnected) return true;
  if (!MONGODB_URI) {
    console.log('⚠️ [Database] MONGODB_URI environment variable not found. Running in localized persistent file mode.');
    return false;
  }

  const now = Date.now();
  if (now - lastConnectionAttempt < CONNECTION_COOLDOWN_MS) {
    // Silently fallback without waiting or printing massive error stacks again
    return false;
  }

  lastConnectionAttempt = now;
  try {
    console.log('⏳ [Database] Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 2000, // Fail-fast in 2 seconds
      connectTimeoutMS: 2000,
    });
    mongoConnected = true;
    console.log('✅ [Database] MongoDB Connected successfully.');
    
    // Register Models
    MUser = mongoose.models.User || mongoose.model('User', UserSchema);
    MVolunteer = mongoose.models.Volunteer || mongoose.model('Volunteer', VolunteerSchema);
    MContact = mongoose.models.Contact || mongoose.model('Contact', ContactSchema);
    MDonation = mongoose.models.Donation || mongoose.model('Donation', DonationSchema);
    MEvent = mongoose.models.Event || mongoose.model('Event', EventSchema);
    MBlog = mongoose.models.Blog || mongoose.model('Blog', BlogSchema);
    MGallery = mongoose.models.GalleryItem || mongoose.model('GalleryItem', GallerySchema);

    // Seed default admin in Mongo if empty
    const adminExists = await MUser.findOne({ role: 'admin' });
    if (!adminExists) {
      await MUser.create({
        email: 'admin@susamskar.org',
        passwordHash: '$2a$10$tZre5D9qI4C/oXg707lG7uqQWbeu3nO9NCOeX1S.3b715pEa8Vn0y', // admin123
        name: 'Administrator',
        role: 'admin'
      });
      console.log('✅ [Database] Created default admin user in MongoDB.');
    }

    // Seed default events in Mongo if empty
    const eventsCount = await MEvent.countDocuments();
    if (eventsCount === 0) {
      const seededEvents = initialData.events.map(ev => {
        const { _id, ...rest } = ev;
        return rest;
      });
      await MEvent.insertMany(seededEvents);
      console.log('✅ [Database] Seeded default events in MongoDB.');
    }

    // Seed default blogs in Mongo if empty
    const blogsCount = await MBlog.countDocuments();
    if (blogsCount === 0) {
      const seededBlogs = initialData.blogs.map(b => {
        const { _id, ...rest } = b;
        return rest;
      });
      await MBlog.insertMany(seededBlogs);
      console.log('✅ [Database] Seeded default blogs in MongoDB.');
    }

    // Seed default gallery items in Mongo if empty
    const galleryCount = await MGallery.countDocuments();
    if (galleryCount === 0) {
      const seededGallery = initialData.gallery.map(g => {
        const { _id, ...rest } = g;
        return rest;
      });
      await MGallery.insertMany(seededGallery);
      console.log('✅ [Database] Seeded default gallery items in MongoDB.');
    }

    // Seed default donations in Mongo if empty
    const donationsCount = await MDonation.countDocuments();
    if (donationsCount === 0) {
      const seededDonations = initialData.donations.map(d => {
        const { _id, ...rest } = d;
        return rest;
      });
      await MDonation.insertMany(seededDonations);
      console.log('✅ [Database] Seeded default donations in MongoDB.');
    }

    return true;
  } catch (error) {
    console.error('❌ [Database] MongoDB connection error:', error);
    console.log('⚠️ [Database] Falling back to localized persistent file mode.');
    mongoConnected = false;
    return false;
  }
}

// Unified Service Layer that supports both Local and MongoDB seamlessly
export const dbService = {
  // --- USERS ---
  users: {
    async find() {
      if (await connectDB()) return await MUser.find().lean();
      return localDB.getCollection('users');
    },
    async findOne(filter: { email?: string; _id?: string }) {
      if (await connectDB()) {
        const query: any = {};
        if (filter.email) query.email = filter.email;
        if (filter._id) query._id = filter._id;
        return await MUser.findOne(query).lean();
      }
      const users = localDB.getCollection('users');
      return users.find(u => 
        (filter.email && u.email === filter.email) || 
        (filter._id && u._id === filter._id)
      ) || null;
    },
    async create(data: Omit<User, '_id' | 'createdAt'>) {
      if (await connectDB()) return await MUser.create(data);
      const users = localDB.getCollection('users');
      const newUser: User = {
        _id: 'usr_' + Math.random().toString(36).substr(2, 9),
        ...data,
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      localDB.setCollection('users', users);
      return newUser;
    },
    async delete(id: string) {
      if (await connectDB()) {
        if (mongoose.Types.ObjectId.isValid(id)) {
          return await MUser.findByIdAndDelete(id);
        }
        return null;
      }
      const users = localDB.getCollection('users');
      const filtered = users.filter(u => u._id !== id);
      localDB.setCollection('users', filtered);
      return true;
    }
  },

  // --- VOLUNTEERS ---
  volunteers: {
    async find() {
      if (await connectDB()) return await MVolunteer.find().sort({ createdAt: -1 }).lean();
      return [...localDB.getCollection('volunteers')].reverse();
    },
    async create(data: Omit<Volunteer, '_id' | 'createdAt' | 'status'>) {
      if (await connectDB()) return await MVolunteer.create(data);
      const items = localDB.getCollection('volunteers');
      const newItem: Volunteer = {
        _id: 'vol_' + Math.random().toString(36).substr(2, 9),
        ...data,
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      items.push(newItem);
      localDB.setCollection('volunteers', items);
      return newItem;
    },
    async updateStatus(id: string, status: 'pending' | 'approved' | 'rejected') {
      if (await connectDB()) {
        if (mongoose.Types.ObjectId.isValid(id)) {
          return await MVolunteer.findByIdAndUpdate(id, { status }, { new: true });
        }
        return null;
      }
      const items = localDB.getCollection('volunteers');
      const idx = items.findIndex(i => i._id === id);
      if (idx !== -1) {
        items[idx].status = status;
        localDB.setCollection('volunteers', items);
        return items[idx];
      }
      return null;
    },
    async delete(id: string) {
      if (await connectDB()) {
        if (mongoose.Types.ObjectId.isValid(id)) {
          return await MVolunteer.findByIdAndDelete(id);
        }
        return null;
      }
      const items = localDB.getCollection('volunteers');
      const filtered = items.filter(i => i._id !== id);
      localDB.setCollection('volunteers', filtered);
      return true;
    }
  },

  // --- CONTACTS ---
  contacts: {
    async find() {
      if (await connectDB()) return await MContact.find().sort({ createdAt: -1 }).lean();
      return [...localDB.getCollection('contacts')].reverse();
    },
    async create(data: Omit<Contact, '_id' | 'createdAt' | 'status'>) {
      if (await connectDB()) return await MContact.create(data);
      const items = localDB.getCollection('contacts');
      const newItem: Contact = {
        _id: 'con_' + Math.random().toString(36).substr(2, 9),
        ...data,
        status: 'unread',
        createdAt: new Date().toISOString()
      };
      items.push(newItem);
      localDB.setCollection('contacts', items);
      return newItem;
    },
    async updateStatus(id: string, status: 'unread' | 'read') {
      if (await connectDB()) {
        if (mongoose.Types.ObjectId.isValid(id)) {
          return await MContact.findByIdAndUpdate(id, { status }, { new: true });
        }
        return null;
      }
      const items = localDB.getCollection('contacts');
      const idx = items.findIndex(i => i._id === id);
      if (idx !== -1) {
        items[idx].status = status;
        localDB.setCollection('contacts', items);
        return items[idx];
      }
      return null;
    },
    async delete(id: string) {
      if (await connectDB()) {
        if (mongoose.Types.ObjectId.isValid(id)) {
          return await MContact.findByIdAndDelete(id);
        }
        return null;
      }
      const items = localDB.getCollection('contacts');
      const filtered = items.filter(i => i._id !== id);
      localDB.setCollection('contacts', filtered);
      return true;
    }
  },

  // --- DONATIONS ---
  donations: {
    async find() {
      if (await connectDB()) return await MDonation.find().sort({ createdAt: -1 }).lean();
      return [...localDB.getCollection('donations')].reverse();
    },
    async create(data: Omit<Donation, '_id' | 'createdAt'>) {
      if (await connectDB()) return await MDonation.create(data);
      const items = localDB.getCollection('donations');
      const newItem: Donation = {
        _id: 'don_' + Math.random().toString(36).substr(2, 9),
        ...data,
        createdAt: new Date().toISOString()
      };
      items.push(newItem);
      localDB.setCollection('donations', items);
      return newItem;
    }
  },

  // --- EVENTS ---
  events: {
    async find() {
      if (await connectDB()) return await MEvent.find().sort({ date: 1 }).lean();
      return [...localDB.getCollection('events')].sort((a, b) => a.date.localeCompare(b.date));
    },
    async create(data: Omit<Event, '_id' | 'createdAt'>) {
      if (await connectDB()) return await MEvent.create(data);
      const items = localDB.getCollection('events');
      const newItem: Event = {
        _id: 'ev_' + Math.random().toString(36).substr(2, 9),
        ...data,
        createdAt: new Date().toISOString()
      };
      items.push(newItem);
      localDB.setCollection('events', items);
      return newItem;
    },
    async update(id: string, data: Partial<Omit<Event, '_id' | 'createdAt'>>) {
      if (await connectDB()) {
        if (mongoose.Types.ObjectId.isValid(id)) {
          return await MEvent.findByIdAndUpdate(id, data, { new: true });
        }
        return null;
      }
      const items = localDB.getCollection('events');
      const idx = items.findIndex(i => i._id === id);
      if (idx !== -1) {
        items[idx] = { ...items[idx], ...data };
        localDB.setCollection('events', items);
        return items[idx];
      }
      return null;
    },
    async delete(id: string) {
      if (await connectDB()) {
        if (mongoose.Types.ObjectId.isValid(id)) {
          return await MEvent.findByIdAndDelete(id);
        }
        return null;
      }
      const items = localDB.getCollection('events');
      const filtered = items.filter(i => i._id !== id);
      localDB.setCollection('events', filtered);
      return true;
    }
  },

  // --- BLOGS ---
  blogs: {
    async find() {
      if (await connectDB()) return await MBlog.find().sort({ createdAt: -1 }).lean();
      return [...localDB.getCollection('blogs')].reverse();
    },
    async create(data: Omit<Blog, '_id' | 'createdAt'>) {
      if (await connectDB()) return await MBlog.create(data);
      const items = localDB.getCollection('blogs');
      const newItem: Blog = {
        _id: 'blog_' + Math.random().toString(36).substr(2, 9),
        ...data,
        createdAt: new Date().toISOString()
      };
      items.push(newItem);
      localDB.setCollection('blogs', items);
      return newItem;
    },
    async update(id: string, data: Partial<Omit<Blog, '_id' | 'createdAt'>>) {
      if (await connectDB()) {
        if (mongoose.Types.ObjectId.isValid(id)) {
          return await MBlog.findByIdAndUpdate(id, data, { new: true });
        }
        return null;
      }
      const items = localDB.getCollection('blogs');
      const idx = items.findIndex(i => i._id === id);
      if (idx !== -1) {
        items[idx] = { ...items[idx], ...data };
        localDB.setCollection('blogs', items);
        return items[idx];
      }
      return null;
    },
    async delete(id: string) {
      if (await connectDB()) {
        if (mongoose.Types.ObjectId.isValid(id)) {
          return await MBlog.findByIdAndDelete(id);
        }
        return null;
      }
      const items = localDB.getCollection('blogs');
      const filtered = items.filter(i => i._id !== id);
      localDB.setCollection('blogs', filtered);
      return true;
    }
  },

  // --- GALLERY ---
  gallery: {
    async find() {
      if (await connectDB()) return await MGallery.find().sort({ createdAt: -1 }).lean();
      return [...localDB.getCollection('gallery')].reverse();
    },
    async create(data: Omit<GalleryItem, '_id' | 'createdAt'>) {
      if (await connectDB()) return await MGallery.create(data);
      const items = localDB.getCollection('gallery');
      const newItem: GalleryItem = {
        _id: 'g_' + Math.random().toString(36).substr(2, 9),
        ...data,
        createdAt: new Date().toISOString()
      };
      items.push(newItem);
      localDB.setCollection('gallery', items);
      return newItem;
    },
    async delete(id: string) {
      if (await connectDB()) {
        if (mongoose.Types.ObjectId.isValid(id)) {
          return await MGallery.findByIdAndDelete(id);
        }
        return null;
      }
      const items = localDB.getCollection('gallery');
      const filtered = items.filter(i => i._id !== id);
      localDB.setCollection('gallery', filtered);
      return true;
    }
  }
};
