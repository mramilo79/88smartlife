import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  limit, 
  increment,
  arrayUnion,
  setDoc,
  Timestamp
} from 'firebase/firestore';
import { auth, db } from './firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export type Platform = 'windows' | 'android' | 'linux';

export type AppItem = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  platforms: {
    type: Platform;
    downloadUrl: string;
  }[];
  category: string;
  createdAt: number;
  downloadCount: number;
  rating?: number;
  ratingsCount?: number;
};

export type VideoItem = {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  category: string;
  createdAt: number;
};

export type SuggestedApp = {
  id: string;
  title: string;
  description: string;
  category: string;
  userEmail: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
};

export type BlogPost = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  imageUrl: string;
  category: string;
  createdAt: number;
};

export type MenuItem = {
  id: string;
  label: string;
  path: string;
  order: number;
  isExternal: boolean;
  parentId?: string | null;
};

export type LessonPlan = {
  id: string;
  title: string;
  category: string;
  grade: string;
  subject: string;
  fileUrl: string;
  fileName: string;
  teacherId: string;
  teacherName: string;
  createdAt: number;
  downloadCount?: number;
};

// Firestore Collection Names
const COLLECTIONS = {
  APPS: 'apps',
  VIDEOS: 'videos',
  SUGGESTIONS: 'suggestions',
  BLOG_POSTS: 'blogPosts',
  RATINGS: 'ratings',
  MENUS: 'menus'
};

// Helper to convert Firestore data to our types
const mapDoc = <T>(doc: any): T => ({ id: doc.id, ...doc.data() } as T);

export const getApps = async (): Promise<AppItem[]> => {
  try {
    const q = query(collection(db, COLLECTIONS.APPS), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => mapDoc<AppItem>(doc));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTIONS.APPS);
    return [];
  }
};

export const getAppById = async (id: string): Promise<AppItem | undefined> => {
  try {
    const docRef = doc(db, COLLECTIONS.APPS, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return mapDoc<AppItem>(docSnap);
    }
    return undefined;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${COLLECTIONS.APPS}/${id}`);
    return undefined;
  }
};

export const saveApp = async (app: Omit<AppItem, 'id' | 'createdAt' | 'downloadCount'>) => {
  try {
    const newApp = {
      ...app,
      createdAt: Date.now(),
      downloadCount: 0,
      rating: 0,
      ratingsCount: 0
    };
    const docRef = await addDoc(collection(db, COLLECTIONS.APPS), newApp);
    return { id: docRef.id, ...newApp };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.APPS);
    throw error;
  }
};

export const incrementDownloadCount = async (id: string) => {
  try {
    const docRef = doc(db, COLLECTIONS.APPS, id);
    await updateDoc(docRef, {
      downloadCount: increment(1)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTIONS.APPS}/${id}`);
  }
};

export const deleteApp = async (id: string) => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.APPS, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.APPS}/${id}`);
  }
};

export const getVideos = async (): Promise<VideoItem[]> => {
  try {
    const q = query(collection(db, COLLECTIONS.VIDEOS), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => mapDoc<VideoItem>(doc));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTIONS.VIDEOS);
    return [];
  }
};

export const saveVideo = async (video: Omit<VideoItem, 'id' | 'createdAt'>) => {
  try {
    const newVideo = {
      ...video,
      createdAt: Date.now()
    };
    const docRef = await addDoc(collection(db, COLLECTIONS.VIDEOS), newVideo);
    return { id: docRef.id, ...newVideo };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.VIDEOS);
    throw error;
  }
};

export const deleteVideo = async (id: string) => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.VIDEOS, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.VIDEOS}/${id}`);
  }
};

export const getYoutubeVideoId = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

export const getSuggestedApps = async (): Promise<SuggestedApp[]> => {
  try {
    const q = query(collection(db, COLLECTIONS.SUGGESTIONS), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => mapDoc<SuggestedApp>(doc));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTIONS.SUGGESTIONS);
    return [];
  }
};

export const saveSuggestedApp = async (app: Omit<SuggestedApp, 'id' | 'createdAt' | 'status'>) => {
  try {
    const newApp = {
      ...app,
      status: 'pending' as const,
      createdAt: Date.now()
    };
    const docRef = await addDoc(collection(db, COLLECTIONS.SUGGESTIONS), newApp);
    return { id: docRef.id, ...newApp };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.SUGGESTIONS);
    throw error;
  }
};

export const deleteSuggestedApp = async (id: string) => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.SUGGESTIONS, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.SUGGESTIONS}/${id}`);
  }
};

export const getBlogPosts = async (): Promise<BlogPost[]> => {
  try {
    const q = query(collection(db, COLLECTIONS.BLOG_POSTS), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => mapDoc<BlogPost>(doc));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTIONS.BLOG_POSTS);
    return [];
  }
};

export const getBlogPostById = async (id: string): Promise<BlogPost | undefined> => {
  try {
    const docRef = doc(db, COLLECTIONS.BLOG_POSTS, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return mapDoc<BlogPost>(docSnap);
    }
    return undefined;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${COLLECTIONS.BLOG_POSTS}/${id}`);
    return undefined;
  }
};

export const saveBlogPost = async (post: Omit<BlogPost, 'id' | 'createdAt' | 'date'>) => {
  try {
    const newPost = {
      ...post,
      createdAt: Date.now(),
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    };
    const docRef = await addDoc(collection(db, COLLECTIONS.BLOG_POSTS), newPost);
    return { id: docRef.id, ...newPost };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.BLOG_POSTS);
    throw error;
  }
};

export const deleteBlogPost = async (id: string) => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.BLOG_POSTS, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.BLOG_POSTS}/${id}`);
  }
};

export const saveAppRating = async (appId: string, rating: number) => {
  try {
    const appRef = doc(db, COLLECTIONS.APPS, appId);
    const appSnap = await getDoc(appRef);
    
    if (appSnap.exists()) {
      const data = appSnap.data();
      const currentCount = data.ratingsCount || 0;
      const currentRating = data.rating || 0;
      
      const newCount = currentCount + 1;
      const newRating = ((currentRating * currentCount) + rating) / newCount;
      
      await updateDoc(appRef, {
        rating: newRating,
        ratingsCount: newCount
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTIONS.APPS}/${appId}`);
  }
};

export const getMenus = async (): Promise<MenuItem[]> => {
  try {
    const q = query(collection(db, COLLECTIONS.MENUS), orderBy('order', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => mapDoc<MenuItem>(doc));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTIONS.MENUS);
    return [];
  }
};

export const saveMenu = async (menu: Omit<MenuItem, 'id'>) => {
  try {
    const docRef = await addDoc(collection(db, COLLECTIONS.MENUS), menu);
    return { id: docRef.id, ...menu };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.MENUS);
    throw error;
  }
};

export const deleteMenu = async (id: string) => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.MENUS, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.MENUS}/${id}`);
  }
};

export const getLessonPlans = async (filters?: { category?: string; grade?: string; subject?: string }): Promise<LessonPlan[]> => {
  try {
    const q = query(collection(db, 'lessonPlans'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    let plans = snapshot.docs.map(doc => mapDoc<LessonPlan>(doc));
    
    if (filters) {
      if (filters.category) plans = plans.filter(p => p.category === filters.category);
      if (filters.grade) plans = plans.filter(p => p.grade === filters.grade);
      if (filters.subject) plans = plans.filter(p => p.subject === filters.subject);
    }
    
    return plans;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'lessonPlans');
    return [];
  }
};

export const saveLessonPlan = async (plan: Omit<LessonPlan, 'id' | 'createdAt' | 'downloadCount'>) => {
  try {
    const newPlan = {
      ...plan,
      createdAt: Date.now(),
      downloadCount: 0
    };
    const docRef = await addDoc(collection(db, 'lessonPlans'), newPlan);
    return { id: docRef.id, ...newPlan };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'lessonPlans');
    throw error;
  }
};

export const incrementLessonPlanDownloadCount = async (id: string) => {
  try {
    const docRef = doc(db, 'lessonPlans', id);
    await updateDoc(docRef, {
      downloadCount: increment(1)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `lessonPlans/${id}`);
  }
};

export const exportData = async () => {
  try {
    const collectionsToExport = [
      COLLECTIONS.APPS,
      COLLECTIONS.VIDEOS,
      COLLECTIONS.SUGGESTIONS,
      COLLECTIONS.BLOG_POSTS,
      COLLECTIONS.MENUS
    ];
    
    const exportObj: Record<string, any[]> = {};
    
    for (const coll of collectionsToExport) {
      const snapshot = await getDocs(collection(db, coll));
      exportObj[coll] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
    
    return exportObj;
  } catch (error) {
    console.error('Error exporting data:', error);
    throw error;
  }
};

export const importData = async (importObj: Record<string, any[]>) => {
  try {
    const collectionsToImport = [
      COLLECTIONS.APPS,
      COLLECTIONS.VIDEOS,
      COLLECTIONS.SUGGESTIONS,
      COLLECTIONS.BLOG_POSTS,
      COLLECTIONS.MENUS
    ];
    
    for (const coll of collectionsToImport) {
      if (importObj[coll] && Array.isArray(importObj[coll])) {
        for (const item of importObj[coll]) {
          const { id, ...data } = item;
          if (id) {
            await setDoc(doc(db, coll, id), data);
          } else {
            await addDoc(collection(db, coll), data);
          }
        }
      }
    }
  } catch (error) {
    console.error('Error importing data:', error);
    throw error;
  }
};

// Initial Data Seeding Function
export const seedDatabase = async () => {
  try {
    const apps = await getApps();
    if (apps.length === 0) {
      const initialApps = [
        {
          title: 'Teacher Grade Calculator',
          description: 'A simple Windows application to calculate student grades quickly and accurately.',
          imageUrl: 'https://picsum.photos/seed/grades/400/300',
          platforms: [
            { type: 'windows' as const, downloadUrl: 'https://example.com/download/grade-calc' }
          ],
          category: 'Education',
        },
        {
          title: 'Lesson Plan Organizer',
          description: 'Organize your daily lesson plans with this easy-to-use Windows tool.',
          imageUrl: 'https://picsum.photos/seed/lesson/400/300',
          platforms: [
            { type: 'windows' as const, downloadUrl: 'https://example.com/download/lesson-organizer' }
          ],
          category: 'Productivity',
        },
        {
          title: 'Student Attendance Tracker',
          description: 'An Android app to track student attendance on the go.',
          imageUrl: 'https://picsum.photos/seed/attendance/400/300',
          platforms: [
            { type: 'android' as const, downloadUrl: 'https://example.com/download/attendance-tracker' },
            { type: 'windows' as const, downloadUrl: 'https://example.com/download/attendance-windows' },
            { type: 'linux' as const, downloadUrl: 'https://example.com/download/attendance-linux' }
          ],
          category: 'Management',
        },
      ];
      for (const app of initialApps) {
        await saveApp(app);
      }
    }

    const blogPosts = await getBlogPosts();
    if (blogPosts.length === 0) {
      const initialPosts = [
        {
          title: '5 Ways to Save Time Grading This Semester',
          excerpt: 'Grading doesn\'t have to take all your weekend. Discover these simple strategies to get your time back.',
          content: `
            Grading is one of the most time-consuming tasks for any teacher. Between lesson planning, classroom management, and actual teaching, finding time to grade student work can feel impossible. Here are 5 ways to save time:

            1. **Use Digital Tools**: Applications like our Grade Calculator can automate the math, reducing errors and saving minutes on every batch of papers.
            2. **Peer Grading**: For simple quizzes, allow students to grade each other's work. It's a learning opportunity for them and a time-saver for you.
            3. **Rubrics are Your Friend**: Create clear rubrics before the assignment. This makes grading more objective and much faster.
            4. **Batch Your Work**: Set aside a specific block of time to grade everything at once rather than doing it in small, inefficient chunks.
            5. **Provide Audio Feedback**: Sometimes, speaking your feedback into a recording is faster than writing it out by hand.

            By implementing even one of these strategies, you can start reclaiming your personal time.
          `,
          author: 'Marlon Ramilo',
          imageUrl: 'https://images.unsplash.com/photo-1454165833767-027ff33027ef?auto=format&fit=crop&q=80&w=800',
          category: 'Teaching Tips',
        },
        {
          title: 'Why Every Teacher Needs a Digital Lesson Plan Organizer',
          excerpt: 'Moving from paper to digital lesson planning can transform your classroom organization.',
          content: `
            The days of bulky paper planners are numbered. Digital lesson planning offers flexibility that paper simply can't match. 

            With a digital organizer, you can:
            - **Search Instantly**: Find that one lesson from three months ago in seconds.
            - **Share Easily**: Collaborate with colleagues by sending a link or a file.
            - **Update on the Fly**: Made a change to your schedule? Just drag and drop.
            - **Link Resources**: Attach PDFs, videos, and websites directly to your plan.

            Our Lesson Plan Organizer for Windows is designed to make this transition as smooth as possible. Give it a try today!
          `,
          author: 'Marlon Ramilo',
          imageUrl: 'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?auto=format&fit=crop&q=80&w=800',
          category: 'Technology',
        }
      ];
      for (const post of initialPosts) {
        await saveBlogPost(post);
      }
    }
  } catch (error) {
    console.warn('Seed database skipped or failed (likely due to permissions):', error);
  }
};

