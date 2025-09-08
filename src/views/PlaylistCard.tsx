import React from 'react';
import { Trash2, Eye, Clock, Video, MoreVertical, Edit3 } from 'lucide-react';
import { Playlist } from '../types/Playlist';

interface PlaylistCardProps {
  playlist: Playlist;
  isSelected: boolean;
  onSelect: (playlist: Playlist) => void;
  onDelete: (id: string) => void;
  onEdit: (playlist: Playlist) => void;
  onStatusToggle: (id: string, status: 'draft' | 'public') => void;
}

const PlaylistCard: React.FC<PlaylistCardProps> = ({
  playlist,
  isSelected,
  onSelect,
  onDelete,
  onEdit,
  onStatusToggle
}) => {
  const [showActions, setShowActions] = React.useState(false);

  const getStatusColor = (status: 'draft' | 'public') => {
    return status === 'public' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800';
  };

  const getStatusIcon = (status: 'draft' | 'public') => {
    return status === 'public' ? <Eye size={14} /> : <Edit3 size={14} />;
  };

  return (
    <div
      className={`group p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 hover:shadow-lg ${
        isSelected
          ? 'border-red-500 bg-red-50 shadow-lg ring-2 ring-red-200'
          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 bg-white'
      }`}
      onClick={() => onSelect(playlist)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <h4 className="font-semibold text-gray-900 truncate text-base">{playlist.title}</h4>
            <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(playlist.status)}`}>
              {getStatusIcon(playlist.status)}
              <span className="capitalize">{playlist.status}</span>
            </div>
          </div>
          <p className="text-sm text-gray-600 line-clamp-2 mb-2">{playlist.description || 'No description'}</p>
        </div>
        <div className="relative ml-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowActions(!showActions);
            }}
            className="p-1 rounded-lg hover:bg-gray-200 transition-colors duration-200 opacity-0 group-hover:opacity-100"
          >
            <MoreVertical size={16} />
          </button>
          
          {showActions && (
            <div className="absolute right-0 top-8 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-10">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(playlist);
                  setShowActions(false);
                }}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2 text-sm"
              >
                <Edit3 size={14} />
                <span>Edit Playlist</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onStatusToggle(playlist.id, playlist.status === 'public' ? 'draft' : 'public');
                  setShowActions(false);
                }}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2 text-sm"
              >
                {playlist.status === 'public' ? <Edit3 size={14} /> : <Eye size={14} />}
                <span>Make {playlist.status === 'public' ? 'Draft' : 'Public'}</span>
              </button>
              <hr className="my-1" />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(playlist.id);
                  setShowActions(false);
                }}
                className="w-full px-4 py-2 text-left hover:bg-red-50 flex items-center space-x-2 text-sm text-red-600"
              >
                <Trash2 size={14} />
                <span>Delete Playlist</span>
              </button>
            </div>
          )}
        </div>
      </div>
      
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-3">
      <div className="flex items-center space-x-1">
  <Video size={12} />
  {playlist.videos?.length
    ? `${playlist.videos.length} video${playlist.videos.length > 1 ? 's' : ''}`
    : 'No videos'}
</div>

          {playlist.totalDuration && (
            <div className="flex items-center space-x-1">
              <Clock size={12} />
              <span>{playlist.totalDuration}</span>
            </div>
          )}
        </div>
        <span className="text-gray-400">{playlist.createdAt}</span>
      </div>
    </div>
  );
};

export default PlaylistCard;