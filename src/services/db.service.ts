import { db } from "@/lib/firebase/config";
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  QueryConstraint,
  addDoc,
  onSnapshot,
  orderBy,
  limit,
  startAfter,
  DocumentData,
  QueryDocumentSnapshot
} from "firebase/firestore";

export const dbService = {
  // Generic Paginated Get
  async getPaginated<T>(
    collectionName: string, 
    limitCount: number, 
    lastDoc?: QueryDocumentSnapshot<DocumentData>,
    constraints: QueryConstraint[] = []
  ): Promise<{ data: T[], lastDoc: QueryDocumentSnapshot<DocumentData> | null }> {
    const qConstraints = [...constraints, limit(limitCount)];
    if (lastDoc) {
      qConstraints.push(startAfter(lastDoc));
    }
    const q = query(collection(db, collectionName), ...qConstraints);
    const querySnapshot = await getDocs(q);
    const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
    const lastVisible = querySnapshot.docs[querySnapshot.docs.length - 1] || null;
    return { data, lastDoc: lastVisible };
  },

  // Generic Get All
  async getAll<T>(collectionName: string, constraints: QueryConstraint[] = []): Promise<T[]> {
    const q = query(collection(db, collectionName), ...constraints);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
  },

  // Generic Get One
  async getOne<T>(collectionName: string, id: string): Promise<T | null> {
    const docRef = doc(db, collectionName, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as T;
    }
    return null;
  },

  // Generic Create with Auto-ID
  async create<T>(collectionName: string, data: Omit<T, "id">): Promise<string> {
    const docRef = await addDoc(collection(db, collectionName), data as any);
    return docRef.id;
  },

  // Generic Create/Overwrite with Specific ID
  async set<T>(collectionName: string, id: string, data: Partial<T>): Promise<void> {
    const docRef = doc(db, collectionName, id);
    await setDoc(docRef, data, { merge: true });
  },

  // Generic Update
  async update<T>(collectionName: string, id: string, data: Partial<T>): Promise<void> {
    const docRef = doc(db, collectionName, id);
    await updateDoc(docRef, data as any);
  },

  // Generic Delete
  async delete(collectionName: string, id: string): Promise<void> {
    const docRef = doc(db, collectionName, id);
    await deleteDoc(docRef);
  },

  // Real-time Subscription
  subscribe<T>(collectionName: string, callback: (data: T[]) => void, constraints: QueryConstraint[] = []) {
    const q = query(collection(db, collectionName), ...constraints);
    return onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as T));
      callback(data);
    });
  },

  // Production Seeding Utility
  async seedData() {
    const { COLLECTIONS } = await import("@/lib/firebase/models");
    
    // 1. Destinations
    const destinations = [
      { name: "Nairobi", description: "The Green City in the Sun", image: "https://images.unsplash.com/photo-1585129819171-80d199f3693e?q=80&w=1000&auto=format&fit=crop", isPopular: true },
      { name: "Mombasa", description: "Coastal Paradise", image: "https://images.unsplash.com/photo-1590251506154-738914619b02?q=80&w=1000&auto=format&fit=crop", isPopular: true },
      { name: "Kisumu", description: "Lakeside Luxury", image: "https://images.unsplash.com/photo-1591873172082-f56f18374e2a?q=80&w=1000&auto=format&fit=crop", isPopular: true },
      { name: "Nakuru", description: "Flamingo Capital", image: "https://images.unsplash.com/photo-1611095773760-41253b8a1bc5?q=80&w=1000&auto=format&fit=crop", isPopular: false }
    ];

    for (const d of destinations) {
      await this.create(COLLECTIONS.DESTINATIONS, d);
    }

    // 2. Vehicles
    const vehicles = [
      { registration: "KDK 001L", model: "Mercedes Sprinter VIP", capacity: 9, status: "active", features: ["WiFi", "AC", "USB", "VIP"] },
      { registration: "KDK 002L", model: "Mercedes Sprinter VIP", capacity: 9, status: "active", features: ["WiFi", "AC", "USB", "VIP"] }
    ];

    const vehicleIds = [];
    for (const v of vehicles) {
      const id = await this.create(COLLECTIONS.VEHICLES, v);
      vehicleIds.push(id);
    }

    // 3. Routes & Schedules
    const routes = [
      { origin: "Nairobi", destination: "Mombasa", distance: 480, duration: 480, basePrice: 3500 },
      { origin: "Mombasa", destination: "Nairobi", distance: 480, duration: 480, basePrice: 3500 }
    ];

    for (const r of routes) {
      const routeId = await this.create(COLLECTIONS.ROUTES, r);
      
      // Add 2 schedules per route (Morning & Afternoon) for today and tomorrow
      const now = new Date();
      const times = [8, 14]; // 8 AM and 2 PM
      
      for (let day = 0; day < 2; day++) {
        for (const hour of times) {
          const departure = new Date(now);
          departure.setDate(now.getDate() + day);
          departure.setHours(hour, 0, 0, 0);
          
          const arrival = new Date(departure);
          arrival.setHours(departure.getHours() + 8);

          await this.create(COLLECTIONS.SCHEDULES, {
            routeId,
            vehicleId: vehicleIds[0],
            departureTime: departure.getTime(),
            arrivalTime: arrival.getTime(),
            price: r.basePrice,
            availableSeats: 9,
            status: "scheduled"
          });
        }
      }
    }
  }
};
