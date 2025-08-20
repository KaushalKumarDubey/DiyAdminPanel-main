import {create} from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Zustand store
const useStore = create(
  persist(
    (set) => ({
      authToken: null,
      setAuthToken: (token) => set({ authToken: token }),
      clearAuthToken: () => set({ authToken: null }),
    
      userName: null,
      setUserName: (name) => set({ userName:name}),
      clearUserName: () => set({ userName: null }),

 
    }),
    {
      name: 'auth-storage', // name of item in storage
      storage: createJSONStorage(() => localStorage), // Use localStorage
      // getStorage: () => (typeof window !== 'undefined' ? localStorage : undefined),
    }
  )
);

export default useStore;