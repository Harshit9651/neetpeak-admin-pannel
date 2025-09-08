import React, { useState, useEffect, useCallback,useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, List, FileVideo, Settings, Upload, X, Save, Play,trash2 } from 'lucide-react';
import { Image as ImageIcon } from 'lucide-react';
import Hls from 'hls.js';
import LoaderOverlay from '../components/LoaderOverlay.jsx'


// Components
import SkeletonLoader from './SkeletonLoader';
import Notification from './Notification';
import PlaylistCard from './PlaylistCard.tsx';
import VideoCard from './VideoCard';

// Types and Services
import { Playlist, Video, PlaylistFormData } from '../types/Playlist.ts';
import { playlistService } from '../services/PlaylistService';
import { useNotifications } from '../hooks/useNotifications.ts';
import {CourseApi} from "../services/api/course.api.js"
import { set } from 'react-hook-form';


const PlaylistCreator: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { notifications, addNotification, removeNotification } = useNotifications();

  // State management
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);

  
  // Modal states
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false);
  const [isEditingPlaylist, setIsEditingPlaylist] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isVideoPlayerOpen, setIsVideoPlayerOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingOverlay , setIsLoadingoverlay] = useState(false);

  
  // Form states
  const [playlistFormData, setPlaylistFormData] = useState<PlaylistFormData>({
image: null,
    title: '',
    description: '',
    courseId: courseId || '',
  });
  
  const [currentVideo, setCurrentVideo] = useState<Video>({
    id: '',
    title: '',
    description: '',
    file: null,
    duration: '0:00',
    size: '0 MB',
    createdAt: '',
    playList_id:'',
    thumbnail: null,
    courseId: courseId || ''
  });
  console.log("hy the Course_id is :",courseId)
  
  const [playingVideo, setPlayingVideo] = useState<Video | null>(null);
  const [isEditingVideo, setIsEditingVideo] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (courseId) {
      fetchPlaylists();
    }
  }, [courseId]);

  const fetchPlaylists = async () => {
    if (!courseId) return;
    
    setIsLoading(true);
    try {
      const response = await CourseApi.getCoursePlayList(courseId);
      console.log("Response from getCoursePlayList:", response);
      if (response.success) {
        setPlaylists(response.data);
      } else {
        addNotification('error', response.message);
      }
    } catch (error) {
      addNotification('error', 'Failed to fetch playlists');
    } finally {
      setIsLoading(false);
    }
  };

  // Playlist handlers
  const handlePlaylistSelect = useCallback(async (playlist: Playlist) => {
    if (playlist.videos.length > 0) {
      setIsLoadingVideos(true);
      setTimeout(() => {
        setSelectedPlaylist(playlist);
        setIsLoadingVideos(false);
      }, 800);
    } else {
      setSelectedPlaylist(playlist);
    }
  }, []);

  const handleCreatePlaylist = async () => {
  
    if (!courseId) return;
    
    if ( !playlistFormData.title ||!playlistFormData.image) {
      addNotification('error', 'Please provide playlist  title');
      return;
    }

    try {
      setIsLoadingoverlay(true);
      const formData = new FormData();
formData.append("title", playlistFormData.title);
formData.append("description", playlistFormData.description);
formData.append("course", courseId); // ✅ make sure this is correct key
formData.append("image", playlistFormData.image);
      const response = await CourseApi.createPlaylist(formData);
      console.log("Response from createPlaylist:", response);
      if (response.success) {
        setPlaylists(prev => [...prev, response.data]);
        setPlaylistFormData({
       image: null,
          title: '',
          description: '',
          courseId: courseId || '',
       
        });
        setIsCreatingPlaylist(false);
        setIsLoadingoverlay(false);
        addNotification('success', 'Playlist created successfully!');
      } else {
        setIsLoadingoverlay(false);
        addNotification('error', response.message);
      }
    } catch (error) {
      setIsLoadingoverlay(false);
      addNotification('error', 'Failed to create playlist');
    }
  };
  const handleVideoUpload = async (file: File) => {
    if (file.size > 100 * 1024 * 1024) {
      addNotification('error', 'Video file must be less than 100MB');
      return;
    }

    const allowedTypes = ['video/mp4', 'video/webm', 'video/avi', 'video/mov'];
    if (!allowedTypes.includes(file.type)) {
      addNotification('error', 'Only MP4, WebM, AVI, and MOV files are supported');
      return;
    }

    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    const duration = await formatDuration(file);
    
    setCurrentVideo(prev => ({
      ...prev,
      file,
      size: `${sizeInMB} MB`,
      duration,
      title: prev.title || file.name.replace(/\.[^/.]+$/, ""),
    }));
  };

const handleAddVideoToPlaylist = async () => {

  if (!selectedPlaylist) {
    addNotification('error', 'Please select a playlist first');
    return;
  }

  if (!currentVideo.title || !currentVideo.file || !currentVideo.thumbnail) {
    addNotification('error', 'Please provide video title and file');
    return;
  }

  if (currentVideo.file.size > 50 * 1024 * 1024) {
    alert("The video file is larger than 50MB. Upload may take time. Please wait...");
  }

  try {
    setIsUploading(true); 

    const formData = new FormData();
    formData.append("title", currentVideo.title);
    formData.append("description", currentVideo.description);
    formData.append("video", currentVideo.file);
    formData.append("duration", currentVideo.duration);
    formData.append("size", currentVideo.size);
    formData.append("plaList_id", selectedPlaylist._id);
    formData.append("courseId", courseId || '');
    formData.append("thumbnail", currentVideo.thumbnail || '');

    const response = await CourseApi.AddPlayListVideo(formData);

    if (response.success) {
      const newVideo = response.data;

      setPlaylists(prev => prev.map(playlist =>
        playlist.id === selectedPlaylist.id
          ? { ...playlist, videos: [...playlist.videos, newVideo] }
          : playlist
      ));

      setSelectedPlaylist(prev => prev ? {
        ...prev,
        videos: [...prev.videos, newVideo]
      } : null);

      // Clear form
      setCurrentVideo({
        id: '',
        title: '',
        description: '',
        file: null,
        duration: '0:00',
        size: '0 MB',
        createdAt: '',
        playList_id: '',
        courseId: courseId || '',
        thumbnail: null,
      });

      setSidebarOpen(false);
      addNotification('success', 'Video added to playlist successfully!');
    } else {
      addNotification('error', response.message);
    }
  } catch (error) {
    addNotification('error', 'Failed to add video to playlist');
  } finally {
    setIsUploading(false); // ✅ Stop loading
  }
};


  const handleEditVideo = (video: Video) => {
    setCurrentVideo(video);
    setIsEditingVideo(true);
    setSidebarOpen(true);
  };



  const handlePlayVideo = (video: Video) => {
    setPlayingVideo(video);
    setIsVideoPlayerOpen(true);
  };

 
  const formatDuration = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        const duration = video.duration;
        const minutes = Math.floor(duration / 60);
        const seconds = Math.floor(duration % 60);
        resolve(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      };
      video.src = URL.createObjectURL(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const videoFile = files.find(file => file.type.startsWith('video/'));
    
    if (videoFile) {
      handleVideoUpload(videoFile);
    }
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setPlaylistFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleVideoFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCurrentVideo(prev => ({
      ...prev,
      [name]: value
    }));
  };

interface PlayingVideo {
  file: string; 
  [key: string]: any;
}

const videoRef = useRef<HTMLVideoElement | null>(null);

useEffect(() => {
  if (playingVideo && playingVideo.HLSLVideoUrl && videoRef.current) {
    const video = videoRef.current;

    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(playingVideo.HLSLVideoUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play();
      });

      return () => {
        hls.destroy();
      };
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = playingVideo.HLSLVideoUrl;
      video.addEventListener('loadedmetadata', () => {
        video.play();
      });
    }
  }
}, [playingVideo]);


const handleStatusToggle = async (playlistId: string, newStatus: 'public' | 'draft') => {
  try {

setIsLoadingoverlay(true);
    const updated = await CourseApi.updatePlayListStatus(playlistId, newStatus);
    console.log("Response from updateStatus:", updated);

    setPlaylists((prev) =>
      prev.map((p) =>
        p._id === playlistId ? { ...p, status: newStatus } : p
      )
    );

    if (selectedPlaylist && selectedPlaylist._id === playlistId) {
      setSelectedPlaylist({ ...selectedPlaylist, status: newStatus });
    }
    setIsLoadingoverlay(false);

    addNotification('success', `Playlist status changed to ${newStatus}`);
  } catch (err) {
    setIsLoadingoverlay(false);
    addNotification('error', 'Failed to update status');
  }
};

const handleEditPlaylist = async () => {
  try {
   setIsLoadingoverlay(true);
    const formData = new FormData();
    formData.append('title', playlistFormData.title);
    formData.append('description', playlistFormData.description);
    formData.append('playlistId', selectedPlaylist?._id || '');

    if (playlistFormData.image) {
      formData.append('image', playlistFormData.image);
    }

    await CourseApi.updatePlayList(formData);

    await fetchPlaylists(); 
    setIsLoadingoverlay(false);           
    setSelectedPlaylist(null);          
    setPlaylistFormData({             
      title: '',
      description: '',
      image: null,
      courseId: '',
    });
    setIsEditingPlaylist(false);       

    addNotification('success', 'Playlist updated successfully!');
  } catch (err) {
    setIsLoadingoverlay(false);
    addNotification('error', 'Failed to update playlist.');
  }
};

const handleDeletePlaylist = async (playlistId: string) => {
  const confirmed = window.confirm("Are you sure you want to delete this playlist?");
  if (!confirmed) return;

  try {
    setIsLoadingoverlay(true); 
    console.log("playlistId to delete:", playlistId);
    await CourseApi.deletePlayList(playlistId);

    await fetchPlaylists(); 
    setSelectedPlaylist(null); 
setIsLoadingoverlay(false);
    addNotification('success', 'Playlist deleted!');
  } catch (err) {
    setIsLoadingoverlay(false);
    addNotification('error', 'Failed to delete playlist.');
  }
};


  return (
    <>
    <LoaderOverlay loading={isLoadingOverlay } />
    <div className="min-h-screen bg-gray-50">
      {/* Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map((notification) => (
          <Notification
            key={notification.id}
            notification={notification}
            onClose={removeNotification}
          />
        ))}
      </div>

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
          
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Course Playlists</h1>
          
            </div>
          </div>
          <div className="d-flex align-items-center gap-3">
  {/* Create Playlist Button */}
  <button
    onClick={() => setIsCreatingPlaylist(true)}
    className="btn btn-danger d-flex align-items-center gap-2 px-4 py-2 rounded-pill shadow-sm"
    style={{
      background: "linear-gradient(to right, #f43f5e, #ec4899)",
      border: "none",
    }}
  >
    <Plus size={18} />
    <span>Create Playlist</span>
  </button>

  {/* Add Video Button (only if playlist is selected) */}
  {selectedPlaylist && (
    <button
      onClick={() => setSidebarOpen(true)}
      className="btn btn-primary d-flex align-items-center gap-2 px-4 py-2 rounded-pill shadow-sm"
      style={{
        background: "linear-gradient(to right, #3b82f6, #06b6d4)",
        border: "none",
      }}
    >
      <Plus size={18} />
      <span>Add Video</span>
    </button>
  )}
</div>

        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Playlists Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <List className="mr-2 text-red-600" size={20} />
                  Playlists
                </h2>
                <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                {playlists?.length || 0}
                </span>
              </div>

              {isLoading ? (
                <SkeletonLoader type="playlist" count={3} />
              ) : Array.isArray(playlists) && playlists.length === 0 ?  (
                <div className="text-center py-8">
                  <FileVideo className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-500 mb-2">No playlists yet</p>
                  <p className="text-sm text-gray-400">Create your first playlist to get started</p>
                  <button
                    onClick={() => setIsCreatingPlaylist(true)}
                    className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-200"
                  >
                    Create Playlist
                  </button>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                {Array.isArray(playlists) && playlists.length > 0 ? (
  playlists.map((playlist) => (
    <PlaylistCard
      key={playlist._id}
      playlist={playlist}
      isSelected={selectedPlaylist?._id === playlist._id}
      onSelect={handlePlaylistSelect}
      onDelete={handleDeletePlaylist}
      onEdit={(playlist) => {
        setPlaylistFormData({
         thumbnail: playlist.thumbnail,
          title: playlist.title,
          description: playlist.description,
         
        });
        setIsEditingPlaylist(true);
      }}
      onStatusToggle={handleStatusToggle}
    />
  ))
) : (
  <div className="text-center text-gray-500 py-4">
    No playlists found. Please create one to get started.
  </div>
)}

                </div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            {selectedPlaylist ? (
              <div className="space-y-6">
                {/* Playlist Header */}
         
<div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 relative">
  <div className="flex items-start justify-between mb-4">
    <div>
      <div className="flex items-center space-x-3 mb-2">
        <h2 className="text-2xl font-bold text-gray-900">{selectedPlaylist.title}</h2>
        <div className={`px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1 ${
          selectedPlaylist.status === 'public' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-orange-100 text-orange-800'
        }`}>
          <span className="capitalize">{selectedPlaylist.status}</span>
        </div>
      </div>
      {selectedPlaylist.description && (
        <p className="text-gray-600 mb-3">{selectedPlaylist.description}</p>
      )}
      <div className="flex items-center space-x-4 text-sm text-gray-500">
        <span>{selectedPlaylist.videos.length} videos</span>
        {selectedPlaylist.totalDuration && (
          <>
            <span>•</span>
            <span>{selectedPlaylist.totalDuration} total</span>
          </>
        )}
        <span>•</span>
        <span>Created {selectedPlaylist.createdAt}</span>
      </div>
    </div>

  <button
  onClick={() =>
    handleStatusToggle(
      selectedPlaylist._id,
      selectedPlaylist.status === 'public' ? 'draft' : 'public'
    )
  }
  className={`px-5 py-2.5 rounded-pill font-semibold text-sm shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
    selectedPlaylist.status === 'public'
      ? 'bg-orange-100 text-orange-800 hover:bg-orange-200 focus:ring-orange-300'
      : 'bg-green-100 text-green-800 hover:bg-green-200 focus:ring-green-300'
  }`}
>
  {selectedPlaylist.status === 'public' ? 'Move to Draft' : 'Publish'}
</button>

  </div>

  {/* 🔽 Edit + Delete Icons Bottom Right */}
<div className="position-absolute bottom-0 end-0 m-4 d-flex gap-3">
  {/* Edit Button */}
  <button
    onClick={() => {
      setPlaylistFormData(selectedPlaylist); // Fill form for edit
      setIsEditingPlaylist(true);
    }}
    className="btn btn-outline-primary d-flex align-items-center gap-2 px-3 py-2"
    title="Edit Playlist"
  >
    <svg xmlns="http://www.w3.org/2000/svg" className="bi bi-pencil" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
      <path d="M12.146.146a.5.5 0 0 1 .708 0l2.999 2.999a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2L13 3.793 14.793 2 13 0.207 11.207 2zM12 4.207 3 13.207V14h.793L13.793 4.793 12 4.207z"/>
    </svg>
    Edit
  </button>

  {/* Delete Button */}
  <button
    onClick={() => handleDeletePlaylist(selectedPlaylist._id)}
    className="btn btn-outline-danger d-flex align-items-center gap-2 px-3 py-2"
    title="Delete Playlist"
  >
    <svg xmlns="http://www.w3.org/2000/svg" className="bi bi-trash" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
      <path d="M5.5 5.5A.5.5 0 0 1 6 5h4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0V6h-3v6.5a.5.5 0 0 1-1 0v-7z"/>
      <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 1 1 0-2h3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1h3a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3a.5.5 0 0 1 .5-.5H5h6h2a.5.5 0 0 1 .5.5v.5h-11V3z"/>
    </svg>
    Delete
  </button>
</div>

</div>

                {/* Videos List */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <FileVideo className="mr-2 text-red-600" size={20} />
                    Videos in Playlist
                  </h3>

                  {isLoadingVideos ? (
                    <SkeletonLoader type="video" count={3} />
                  ) : selectedPlaylist.videos.length === 0 ? (
                    <div className="text-center py-12">
                      <FileVideo className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-gray-500 mb-2">No videos in this playlist</p>
                      <p className="text-sm text-gray-400 mb-4">Click "Add Video" to start adding content</p>
                  <div className="d-flex justify-content-center mt-4">
  <button
    onClick={() => setSidebarOpen(true)}
    className="btn d-flex align-items-center gap-2 px-4 py-2 rounded-pill shadow-sm text-white"
    style={{
      background: "linear-gradient(to right, #3b82f6, #06b6d4)", // Blue to Cyan
      border: "none",
    }}
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
    <span>Add First Video</span>
  </button>
</div>

                    </div>
                  ) : (
                    <div className="space-y-4">
                      {selectedPlaylist.videos.map((video, index) => (
                        <VideoCard
                          key={video.id}
                          video={video}
                          index={index}
                          onPlay={handlePlayVideo}
                          onEdit={handleEditVideo}
                          onDelete={handleDeletePlaylist}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
                {isLoading ? (
                  <SkeletonLoader type="card" />
                ) : (
                  <>
                    <List className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Select a Playlist</h3>
                    <p className="text-gray-500">Choose a playlist from the sidebar to view and manage its videos</p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create/Edit Playlist Modal */}
{(isCreatingPlaylist || isEditingPlaylist) && (
  <>
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40 transition-opacity duration-300"
      onClick={() => {
        setIsCreatingPlaylist(false);
        setIsEditingPlaylist(false);
      }}
    />
    <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-2xl shadow-2xl z-50 p-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">
          {isCreatingPlaylist ? 'Create New Playlist' : 'Edit Playlist'}
        </h3>
        <button
          onClick={() => {
            setIsCreatingPlaylist(false);
            setIsEditingPlaylist(false);
          }}
          className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
        >
          <X size={24} />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Playlist Title *
          </label>
          <input
            type="text"
            name="title"
            value={playlistFormData.title}
            onChange={handleFormChange}
            placeholder="Complete Course Series"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors duration-200"
          />
        </div>

        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Thumbnail *
          </label>

          <div
            className="flex items-center justify-center w-full border-2 border-dashed border-gray-300 rounded-lg h-40 cursor-pointer relative group hover:border-red-500 transition"
            onClick={() => document.getElementById("thumbnail-upload").click()}
          >
            {playlistFormData.image ? (
              <img
                src={
                  typeof playlistFormData.image === "string"
                    ? playlistFormData.image
                    : URL.createObjectURL(playlistFormData.image)
                }
                alt="Preview"
                className="object-cover h-full w-full rounded-lg"
              />
            ) : (
              <div className="flex flex-col items-center text-gray-400">
                <ImageIcon className="w-10 h-10 mb-2" />
                <p className="text-sm">Click to upload thumbnail</p>
              </div>
            )}
            <input
              id="thumbnail-upload"
              type="file"
              accept="image/*"
              onChange={(e) =>
                setPlaylistFormData((prev) => ({
                  ...prev,
                  image: e.target.files[0],
                }))
              }
              className="hidden"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            name="description"
            value={playlistFormData.description}
            onChange={handleFormChange}
            placeholder="Describe what this playlist contains..."
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors duration-200 resize-none"
          />
        </div>

    <div className="w-100 d-flex justify-content-center">
  <button
    onClick={isCreatingPlaylist ? handleCreatePlaylist : handleEditPlaylist}
    className="btn d-flex align-items-center justify-content-center gap-2 px-4 py-3 rounded-pill shadow-lg text-white"
    style={{
      background: "linear-gradient(to right, #ef4444, #ec4899)", // red-500 to pink-500
      fontWeight: "500",
      fontSize: "1rem",
      width: "100%",
      border: "none",
    }}
  >
    <Save size={18} />
    <span>{isCreatingPlaylist ? 'Create Playlist' : 'Save Changes'}</span>
  </button>
</div>

      </div>
    </div>
  </>
)}


      {/* Video Upload Sidebar */}
      {isSidebarOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40 transition-opacity duration-300"
            onClick={() => setSidebarOpen(false)}
          />
          <div className={`fixed top-0 right-0 h-full w-full max-w-lg bg-white shadow-2xl z-50 transform transition-transform duration-300 overflow-y-auto ${
            isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
          }`}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  {isEditingVideo ? 'Edit Video' : 'Add New Video'}
                </h3>
                <button
                  onClick={() => {
                    setSidebarOpen(false);
                    setIsEditingVideo(false);
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                {/* Video Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Video File *
                  </label>
                  <div
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-200 ${
                      dragOver ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                    }`}
                    onDrop={handleDrop}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                  >
                    <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-gray-600 mb-2">
                      Drag and drop your video here, or
                    </p>
                    <label className="relative overflow-hidden inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg cursor-pointer transition-all duration-300 hover:scale-105 group">
                      <div className="relative">Choose File</div>
                      <input
                        type="file"
                        className="hidden"
                        accept="video/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleVideoUpload(file);
                        }}
                      />
                    </label>
                    {currentVideo.file && (
                      <div className="mt-4 p-3 bg-green-50 rounded-lg">
                        <p className="text-sm text-green-800 font-medium">{currentVideo.file.name}</p>
                        <p className="text-xs text-green-600">{currentVideo.size} • {currentVideo.duration}</p>
                      </div>
                    )}
                  </div>
                </div>
                <div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Thumbnail Image *
  </label>

  <div
    className="flex items-center justify-center w-full border-2 border-dashed border-gray-300 rounded-lg h-40 cursor-pointer relative group hover:border-blue-500 transition"
    onClick={() => document.getElementById("thumbnail-upload").click()}
  >
    {currentVideo.thumbnail ? (
      <img
        src={URL.createObjectURL(currentVideo.thumbnail)}
        alt="Thumbnail Preview"
        className="object-cover h-full w-full rounded-lg"
      />
    ) : (
      <div className="flex flex-col items-center text-gray-400">
        <ImageIcon className="w-10 h-10 mb-2" />
        <p className="text-sm">Click to upload thumbnail</p>
      </div>
    )}

    <input
      id="thumbnail-upload"
      type="file"
      accept="image/*"
      className="hidden"
      onChange={(e) =>
        setCurrentVideo((prev) => ({
          ...prev,
          thumbnail: e.target.files[0],
        }))
      }
    />
  </div>
</div>


                {/* Video Details */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Video Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={currentVideo.title}
                    onChange={handleVideoFormChange}
                    placeholder="Enter video title"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Video Description
                  </label>
                  <textarea
                    name="description"
                    value={currentVideo.description}
                    onChange={handleVideoFormChange}
                    placeholder="Describe what this video covers..."
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 resize-none"
                  />
                </div>

<button
  onClick={handleAddVideoToPlaylist}
  disabled={isUploading}
  className={`w-full px-5 py-3 rounded-pill font-medium transition-all duration-300 d-flex align-items-center justify-content-center gap-2 shadow-lg text-white ${
    isUploading
      ? 'bg-gradient-to-r from-blue-400 to-cyan-400 opacity-60 cursor-not-allowed'
      : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-xl hover:scale-105'
  }`}
>
  {isUploading ? (
    <>
      <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        ></circle>
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z"
        ></path>
      </svg>
      <span className="ml-2">Uploading...</span>
    </>
  ) : (
    <>
      <Plus size={18} />
      <span>{isEditingVideo ? 'Update Video' : 'Add to Playlist'}</span>
    </>
  )}
</button>


              </div>
            </div>
          </div>
        </>
      )}

      {/* Video Player Modal */}
      {isVideoPlayerOpen && playingVideo && (
        <>
          <div 
            className="fixed inset-0 bg-black bg-opacity-95 backdrop-blur-sm z-50 transition-opacity duration-300"
            onClick={() => setIsVideoPlayerOpen(false)}
          />
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl h-auto bg-black rounded-2xl shadow-2xl z-50 overflow-hidden">
            <div className="relative">
              {/* Video Player */}
              <div className="relative bg-black">
<video
  ref={videoRef}
  className="w-full h-auto max-h-[70vh] object-contain"
  controls
/>


                
                {/* Close Button */}
                <button
                  onClick={() => setIsVideoPlayerOpen(false)}
                  className="absolute top-4 right-4 w-12 h-12 bg-black bg-opacity-50 hover:bg-opacity-70 text-white rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
                >
                  <X size={24} />
                </button>
              </div>
              
              {/* Video Info */}
              <div className="bg-white p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{playingVideo.title}</h3>
                    {playingVideo.description && (
                      <p className="text-gray-600 mb-4 leading-relaxed">{playingVideo.description}</p>
                    )}
                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-green-600 font-medium">Now Playing</span>
                      </div>
                      <div>{playingVideo.duration}</div>
                      <div>{playingVideo.size}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
    </>
  );
};

export default PlaylistCreator;