import { Playlist, Video, PlaylistFormData, ApiResponse } from '../types/Playlist';

// Mock API service - replace with actual API calls
class PlaylistService {
  private baseUrl = '/api/playlists';
  
  // Simulate API delay
  private delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  async getPlaylistsByCourseId(courseId: string): Promise<ApiResponse<Playlist[]>> {
    await this.delay(1500); // Simulate network delay
    
    try {
      // Mock data - replace with actual API call
      const mockPlaylists: Playlist[] = [
        {
          id: '1',
          name: 'JavaScript Fundamentals',
          title: 'Complete JavaScript Course',
          description: 'Learn JavaScript from basics to advanced concepts',
          thumbnail: null,
          videos: [
            {
              id: 'v1',
              title: 'Introduction to JavaScript',
              description: 'Basic concepts and syntax',
              file: null,
              thumbnail: null,
              duration: '15:30',
              size: '45.2 MB',
              isPlaying: false,
              order: 1,
              createdAt: new Date().toISOString()
            },
            {
              id: 'v2',
              title: 'Variables and Data Types',
              description: 'Understanding different data types in JavaScript',
              file: null,
              thumbnail: null,
              duration: '22:45',
              size: '67.8 MB',
              isPlaying: false,
              order: 2,
              createdAt: new Date().toISOString()
            }
          ],
          createdAt: '2024-01-15',
          updatedAt: new Date().toISOString(),
          courseId: courseId,
          status: 'public',
          totalDuration: '38:15'
        },
        {
          id: '2',
          name: 'React Basics',
          title: 'React Development Course',
          description: 'Build modern web applications with React',
          thumbnail: null,
          videos: [],
          createdAt: '2024-01-20',
          updatedAt: new Date().toISOString(),
          courseId: courseId,
          status: 'draft',
          totalDuration: '0:00'
        }
      ];

      return {
        success: true,
        data: mockPlaylists,
        message: 'Playlists fetched successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        message: 'Failed to fetch playlists'
      };
    }
  }

  async createPlaylist(courseId: string, playlistData: PlaylistFormData): Promise<ApiResponse<Playlist>> {
    await this.delay(1000);
    
    try {
      const newPlaylist: Playlist = {
        id: Date.now().toString(),
        title: playlistData.title,
        description: playlistData.description,
        videos: [],
        createdAt: new Date().toLocaleDateString(),
        updatedAt: new Date().toISOString(),
        courseId,
     
        totalDuration: '0:00'
      };

      return {
        success: true,
        data: newPlaylist,
        message: 'Playlist created successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: {} as Playlist,
        message: 'Failed to create playlist'
      };
    }
  }

  async updatePlaylist(id: string, playlistData: Partial<PlaylistFormData>): Promise<ApiResponse<Playlist>> {
    await this.delay(800);
    
    try {
      // Mock update - replace with actual API call
      return {
        success: true,
        data: {} as Playlist,
        message: 'Playlist updated successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: {} as Playlist,
        message: 'Failed to update playlist'
      };
    }
  }

  async deletePlaylist(id: string): Promise<ApiResponse<boolean>> {
    await this.delay(500);
    
    try {
      return {
        success: true,
        data: true,
        message: 'Playlist deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: false,
        message: 'Failed to delete playlist'
      };
    }
  }

  async addVideoToPlaylist(playlistId: string, videoData: Omit<Video, 'id' | 'createdAt'>): Promise<ApiResponse<Video>> {
    await this.delay(1200);
    
    try {
      const newVideo: Video = {
        ...videoData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString()
      };

      return {
        success: true,
        data: newVideo,
        message: 'Video added to playlist successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: {} as Video,
        message: 'Failed to add video to playlist'
      };
    }
  }

  async updatePlaylistStatus(id: string, status: 'draft' | 'public'): Promise<ApiResponse<boolean>> {
    await this.delay(600);
    
    try {
      return {
        success: true,
        data: true,
        message: `Playlist ${status === 'public' ? 'published' : 'moved to draft'} successfully`
      };
    } catch (error) {
      return {
        success: false,
        data: false,
        message: 'Failed to update playlist status'
      };
    }
  }
}

export const playlistService = new PlaylistService();