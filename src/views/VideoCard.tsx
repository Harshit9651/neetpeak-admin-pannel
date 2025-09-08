import React from 'react';
import { Play, Edit3, Trash2, Clock, FileVideo, Eye } from 'lucide-react';
import { Video } from '../types/Playlist';

interface VideoCardProps {
  video: Video;
  index: number;
  onPlay: (video: Video) => void;
  onEdit: (video: Video) => void;
  onDelete: (videoId: string) => void;
}

const VideoCard: React.FC<VideoCardProps> = ({
  video,
  index,
  onPlay,
  onEdit,
  onDelete
}) => {
  return (
    <div className="group flex items-center space-x-4 p-4 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 hover:shadow-md hover:border-gray-200 transition-all duration-300">
      <div className="flex-shrink-0 relative">
        <div className="w-36 h-24 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl overflow-hidden relative shadow-lg">
          {video.file && (
            <video
              className="w-full h-full object-cover"
              muted
            >
              <source src={URL.createObjectURL(video.file)} type={video.file.type} />
            </video>
          )}
          <div 
            className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center cursor-pointer hover:bg-opacity-30 transition-all duration-200"
            onClick={() => onPlay(video)}
          >
            <div className="w-12 h-12 bg-white bg-opacity-90 rounded-full flex items-center justify-center hover:bg-opacity-100 transition-all duration-200 hover:scale-110">
              <Play className="text-gray-800 fill-current ml-1" size={20} />
            </div>
          </div>
          <div className="absolute bottom-2 right-2 bg-black bg-opacity-80 text-white text-xs px-2 py-1 rounded">
            {video.duration}
          </div>
          <div className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1 rounded font-semibold">
            #{index + 1}
          </div>
        </div>
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between mb-2">
          <h4 className="text-lg font-semibold text-gray-900 truncate pr-2 group-hover:text-red-600 transition-colors duration-200">
            {video.title}
          </h4>
          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
            <button
              onClick={() => onEdit(video)}
              className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 hover:scale-110 transition-all duration-200 shadow-sm hover:shadow-md"
              title="Edit video"
            >
              <Edit3 size={16} />
            </button>
            <button
              onClick={() => onDelete(video.id)}
              className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 hover:scale-110 transition-all duration-200 shadow-sm hover:shadow-md"
              title="Remove video"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
        
        {video.description && (
          <p className="text-sm text-gray-600 line-clamp-2 mb-3 leading-relaxed">{video.description}</p>
        )}
        
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <div className="flex items-center space-x-1">
            <Clock size={14} />
            <span>{video.duration}</span>
          </div>
          <div className="flex items-center space-x-1">
            <FileVideo size={14} />
            <span>{video.size}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-green-600 font-medium">Ready</span>
          </div>
          <div className="text-xs text-gray-400">
            Added {new Date(video.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;