export interface Video {
  id: string;
  title: string;
  description: string;
  file: File | null;
thumbnail: File | null;
  duration: string;
  size: string;
    playList_id:''
  createdAt: string;
  courseId: string;

}

export interface Playlist {
  id: string;
  name: string;
  title: string;
  description: string;
  thumbnail: File | null;
  videos: Video[];
  createdAt: string;
  updatedAt: string;
  courseId: string;
  status: 'draft' | 'public';
  totalDuration: string;
  isLoading?: boolean;
}

export interface PlaylistFormData {
  title: string;
  description: string;
 image: File | null;
 courseId: string;
  
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface NotificationState {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  id: string;
}