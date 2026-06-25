export interface User {
  _id: string;
  email: string;
  name: string;
  role: 'admin' | 'volunteer' | 'user';
  createdAt?: string;
}

export interface Volunteer {
  _id: string;
  name: string;
  email: string;
  phone: string;
  skills?: string;
  message?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Contact {
  _id: string;
  name: string;
  email: string;
  phone?: string;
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
  date: string;
  description: string;
  location: string;
  image: string;
  status: 'upcoming' | 'completed';
  createdAt?: string;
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
  createdAt?: string;
}
