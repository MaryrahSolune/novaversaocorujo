
// src/services/testimonialService.ts
'use server';

import { rtdb } from '@/lib/firebase';
import { ref, push, set, get, serverTimestamp, query, orderByChild, limitToLast } from 'firebase/database';
import type { UserProfileData } from './userService';

export interface Testimonial {
  id: string;
  userId: string;
  userName: string;
  userAvatar: UserProfileData['avatar'] | null;
  comment: string;
  readingType: string;
  createdAt: number;
}

export interface NewTestimonialData {
  userId: string;
  userName: string;
  userAvatar: UserProfileData['avatar'] | null;
  comment: string;
  readingType: string;
}

/**
 * Adds a new testimonial to the database.
 * @param data The testimonial data to be saved.
 */
export async function addTestimonial(data: NewTestimonialData): Promise<void> {
  const testimonialsRef = ref(rtdb, 'testimonials');
  const newTestimonialRef = push(testimonialsRef);

  const dataToSave = {
    ...data,
    createdAt: serverTimestamp(),
  };

  try {
    await set(newTestimonialRef, dataToSave);
  } catch (error) {
    console.error("Error adding testimonial to RTDB:", error);
    throw new Error("Could not save the testimonial.");
  }
}

/**
 * Fetches the latest testimonials from the database.
 * @param limit The number of testimonials to fetch.
 * @returns A promise that resolves to an array of testimonials.
 */
export async function getLatestTestimonials(limit: number = 2): Promise<Testimonial[]> {
  const testimonialsRef = ref(rtdb, 'testimonials');
  const recentTestimonialsQuery = query(testimonialsRef, orderByChild('createdAt'), limitToLast(limit));

  try {
    const snapshot = await get(recentTestimonialsQuery);
    const testimonials: Testimonial[] = [];
    if (snapshot.exists()) {
      snapshot.forEach((childSnapshot) => {
        testimonials.push({ id: childSnapshot.key!, ...childSnapshot.val() });
      });
      // Reverse to show the most recent first
      return testimonials.reverse();
    }
    return [];
  } catch (error) {
    console.error("Error fetching latest testimonials from RTDB:", error);
    throw new Error("Could not fetch testimonials.");
  }
}
