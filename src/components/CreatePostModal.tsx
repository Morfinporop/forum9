import { useState } from 'react';
import { useForumStore } from '../store';

interface CreatePostModalProps {
  channelId: string;
  onClose: () => void;
}

export default function CreatePostModal({ channelId, onClose }: CreatePostModalProps) {
  const { currentUser, addPost } = useForumStore();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [media, setMedia] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleMediaUpload = (files: FileList | null) => {
    if (!files) return;
    
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        setMedia(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleMediaUpload(e.dataTransfer.files);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim() || !currentUser || isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      // Сжимаем медиа если слишком большие
      const compressedMedia = media.map(m => {
        // Если строка больше 2MB, не отправляем
        if (m.length > 2 * 1024 * 1024) {
          console.warn('Media too large, skipping');
          return null;
        }
        return m;
      }).filter(Boolean) as string[];
      
      await addPost({
        channelId,
        title,
        content,
        authorId: currentUser.steamId64,
        authorName: currentUser.name,
        authorAvatar: currentUser.avatar,
        authorRole: currentUser.role,
        likes: 0,
        likedBy: [],
        views: 0,
        viewedBy: [],
        media: compressedMedia,
        replies: []
      });
      
      onClose();
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Ошибка при создании темы. Попробуйте уменьшить размер файлов.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const removeMedia = (index: number) => {
    setMedia(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="glass-strong rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gradient">Создать тему</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-all duration-300 hover:scale-110"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="text-sm text-white/50 block mb-1">Заголовок</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Введите заголовок темы"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-white/30 transition-colors"
            />
          </div>

          <div>
            <label className="text-sm text-white/50 block mb-1">Содержание</label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Опишите вашу тему подробно..."
              className="w-full h-40 px-4 py-3 bg-white/5 border border-white/10 rounded-xl resize-none focus:outline-none focus:border-white/30 transition-colors"
            />
          </div>

          {/* Media upload */}
          <div
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 ${
              isDragging ? 'border-white bg-white/10' : 'border-white/20 hover:border-white/40'
            }`}
          >
            <input
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={e => handleMediaUpload(e.target.files)}
              className="hidden"
              id="media-upload"
            />
            <label htmlFor="media-upload" className="cursor-pointer">
              <svg className="w-12 h-12 mx-auto mb-3 text-white/40" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
              </svg>
              <p className="text-white/60">Перетащите файлы сюда или нажмите для выбора</p>
              <p className="text-sm text-white/40 mt-1">Фото и видео (макс. 50MB)</p>
            </label>
          </div>

          {/* Media preview */}
          {media.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {media.map((m, i) => (
                <div key={i} className="relative group">
                  {m.startsWith('data:video') ? (
                    <video src={m} className="w-full h-24 rounded-lg object-cover" />
                  ) : (
                    <img src={m} alt="" className="w-full h-24 rounded-lg object-cover" />
                  )}
                  <button
                    onClick={() => removeMedia(i)}
                    className="absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                  >
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-white/10 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-white/10 rounded-xl hover:bg-white/20 transition-all duration-300 hover:scale-105"
          >
            Отмена
          </button>
          <button
            onClick={handleSubmit}
            disabled={!title.trim() || !content.trim() || isSubmitting}
            className="px-6 py-2.5 bg-white text-black rounded-xl font-medium hover:bg-white/90 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 hover:scale-105"
          >
            {isSubmitting && (
              <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
            )}
            {isSubmitting ? 'Публикация...' : 'Опубликовать'}
          </button>
        </div>
      </div>
    </div>
  );
}
