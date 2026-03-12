import { useState, useRef } from 'react';
import { useForumStore } from '../store';

export default function ProfilePage() {
  const { currentUser, logout, updateProfile, roles, posts } = useForumStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const handleStartEdit = () => {
    if (currentUser) {
      setEditName(currentUser.name);
      setEditBio(currentUser.bio || '');
      setIsEditing(true);
    }
  };

  const handleSave = async () => {
    await updateProfile({ name: editName, bio: editBio });
    setIsEditing(false);
    setEditName('');
    setEditBio('');
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditName('');
    setEditBio('');
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateProfile({ avatar: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateProfile({ banner: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const loginViaSteam = () => {
    const returnUrl = window.location.origin + window.location.pathname;
    const steamLoginUrl = `https://steamcommunity.com/openid/login?openid.ns=http://specs.openid.net/auth/2.0&openid.mode=checkid_setup&openid.return_to=${encodeURIComponent(returnUrl)}&openid.realm=${encodeURIComponent(window.location.origin)}&openid.identity=http://specs.openid.net/auth/2.0/identifier_select&openid.claimed_id=http://specs.openid.net/auth/2.0/identifier_select`;
    window.location.href = steamLoginUrl;
  };

  if (!currentUser) {
    return (
      <div className="glass-strong rounded-3xl overflow-hidden animate-fade-in">
        {/* Banner placeholder - gradient only */}
        <div className="h-56 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-white/5 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent"></div>
          
          {/* Decorative elements */}
          <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-24 h-24 bg-white/5 rounded-full blur-2xl"></div>
        </div>
        
        <div className="p-10 text-center -mt-20 relative">
          <div className="w-28 h-28 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-white/15 to-white/5 flex items-center justify-center border border-white/10 shadow-2xl shadow-black/50 animate-float">
            <svg className="w-14 h-14 text-white/30" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-3 text-gradient">Профиль</h1>
          <p className="text-white/50 mb-10 text-lg">Войдите через Steam для доступа к форуму</p>
          
          <button
            onClick={loginViaSteam}
            className="inline-flex items-center gap-4 px-10 py-5 bg-gradient-to-r from-[#1b2838] via-[#2a475e] to-[#1b2838] hover:from-[#2a475e] hover:via-[#3d6a8a] hover:to-[#2a475e] rounded-2xl font-semibold text-lg transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20 border border-white/10 shine"
          >
            {/* Steam icon */}
            <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2a10 10 0 0 1 10 10 10 10 0 0 1-10 10c-4.6 0-8.45-3.08-9.64-7.27l3.83 1.58a2.84 2.84 0 0 0 2.78 2.27c1.56 0 2.83-1.27 2.83-2.83v-.13l3.4-2.43h.08c2.08 0 3.77-1.69 3.77-3.77s-1.69-3.77-3.77-3.77-3.77 1.69-3.77 3.77v.05l-2.37 3.46-.16-.01c-.55 0-1.07.16-1.5.44L2 10.08A10 10 0 0 1 12 2m6.28 8.58c0-1.38-1.13-2.52-2.52-2.52s-2.52 1.14-2.52 2.52 1.13 2.52 2.52 2.52 2.52-1.13 2.52-2.52m-9.95 5.25a1.89 1.89 0 0 1 0-2.67 1.89 1.89 0 0 1 2.67 0 1.89 1.89 0 0 1 0 2.67 1.89 1.89 0 0 1-2.67 0z"/>
            </svg>
            Войти через Steam
          </button>
        </div>
      </div>
    );
  }

  const role = roles.find(r => r.id === currentUser.role);
  const userPosts = posts.filter(p => p.authorId === currentUser.steamId64);
  const userReplies = posts.reduce((acc, p) => 
    acc + (p.replies?.filter(r => r.authorId === currentUser.steamId64).length || 0), 0
  );
  const receivedLikes = posts.reduce((acc, p) => {
    let likes = p.authorId === currentUser.steamId64 ? (p.likes || 0) : 0;
    likes += (p.replies || [])
      .filter(r => r.authorId === currentUser.steamId64)
      .reduce((a, r) => a + (r.likes || 0), 0);
    return acc + likes;
  }, 0);

  return (
    <div className="animate-fade-in">
      {/* Banner */}
      <div className="relative h-64 rounded-t-3xl overflow-hidden group">
        {currentUser.banner?.startsWith('data:video') ? (
          <video 
            src={currentUser.banner} 
            className="w-full h-full object-cover"
            autoPlay
            loop
            muted
            playsInline
          />
        ) : currentUser.banner ? (
          <div 
            className="w-full h-full bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{ backgroundImage: `url(${currentUser.banner})` }}
          />
        ) : (
          // No default image, just gradient
          <div className="w-full h-full bg-gradient-to-br from-white/10 via-white/5 to-transparent">
            <div className="absolute top-10 left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl animate-float"></div>
            <div className="absolute bottom-10 right-10 w-32 h-32 bg-white/5 rounded-full blur-2xl animate-float" style={{ animationDelay: '1s' }}></div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/30 to-transparent"></div>
        
        <input
          ref={bannerInputRef}
          type="file"
          accept="image/*,image/gif,video/*"
          onChange={handleBannerChange}
          className="hidden"
        />
        {/* Кнопка в правом верхнем углу, всегда видна */}
        <button
          onClick={() => bannerInputRef.current?.click()}
          className="absolute top-4 right-4 p-3.5 glass-strong rounded-xl hover:bg-white/20 transition-all duration-300 hover:scale-110 border border-white/10 z-10"
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>

      {/* Profile card */}
      <div className="glass-strong rounded-b-3xl p-8 -mt-24 relative">
        {/* Avatar */}
        <div className="relative inline-block mb-8">
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*,image/gif,video/*"
            onChange={handleAvatarChange}
            className="hidden"
          />
          <div className="relative group">
            {currentUser.avatar?.startsWith('data:video') ? (
              <video 
                src={currentUser.avatar} 
                className="w-32 h-32 rounded-2xl object-cover border-4 border-[#0a0a0a] shadow-2xl shadow-black/50"
                autoPlay
                loop
                muted
                playsInline
              />
            ) : (
              <img
                src={currentUser.avatar || 'https://avatars.steamstatic.com/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg'}
                alt=""
                className="w-32 h-32 rounded-2xl object-cover border-4 border-[#0a0a0a] shadow-2xl shadow-black/50 transition-transform duration-300 group-hover:scale-105"
              />
            )}
            <button
              onClick={() => avatarInputRef.current?.click()}
              className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-sm"
            >
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>
          
          {/* Online indicator */}
          <span className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-4 border-[#0a0a0a] animate-pulse"></span>
        </div>

        {/* Info */}
        {isEditing ? (
          <div className="space-y-5 mb-8 max-w-lg">
            <div>
              <label className="text-sm text-white/50 block mb-2 font-medium">Имя</label>
              <input
                type="text"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                className="w-full px-5 py-4 input-field rounded-xl text-lg"
              />
            </div>
            <div>
              <label className="text-sm text-white/50 block mb-2 font-medium">Описание</label>
              <textarea
                value={editBio}
                onChange={e => setEditBio(e.target.value)}
                className="w-full h-32 px-5 py-4 input-field rounded-xl resize-none"
                placeholder="Расскажите о себе..."
              />
            </div>
            <div className="flex gap-4 pt-2">
              <button
                type="button"
                onClick={handleSave}
                className="btn-primary px-8 py-3 rounded-xl font-semibold hover:scale-105 transition-all duration-300"
              >
                Сохранить
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="btn-secondary px-8 py-3 rounded-xl hover:scale-105 transition-all duration-300"
              >
                Отмена
              </button>
            </div>
          </div>
        ) : (
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <h1 className="text-4xl font-bold text-gradient">{currentUser.name}</h1>
              {role && (
                <span 
                  className="px-4 py-1.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all duration-300 hover:scale-105"
                  style={{ 
                    backgroundColor: `${role.color}15`, 
                    color: role.color, 
                    border: `1px solid ${role.color}30`,
                    boxShadow: `0 0 20px ${role.color}10`
                  }}
                >
                  {role.name}
                </span>
              )}
            </div>
            <p className="text-white/60 text-lg max-w-2xl">{currentUser.bio || 'Нет описания'}</p>
          </div>
        )}

        {/* SteamIDs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="glass rounded-xl p-5 hover:bg-white/[0.08] transition-all duration-300 group">
            <p className="text-xs text-white/40 mb-2 uppercase tracking-wider font-medium">SteamID64</p>
            <p className="font-mono text-sm select-all group-hover:text-white transition-colors">{currentUser.steamId64}</p>
          </div>
          <div className="glass rounded-xl p-5 hover:bg-white/[0.08] transition-all duration-300 group">
            <p className="text-xs text-white/40 mb-2 uppercase tracking-wider font-medium">SteamID32</p>
            <p className="font-mono text-sm select-all group-hover:text-white transition-colors">{currentUser.steamId32}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="glass rounded-2xl p-6 text-center border border-white/5 hover:border-white/15 transition-all duration-300 hover:scale-105 cursor-default group">
            <p className="text-4xl font-bold mb-2 text-gradient">{userPosts.length}</p>
            <p className="text-sm text-white/50 group-hover:text-white/70 transition-colors">Тем создано</p>
          </div>
          <div className="glass rounded-2xl p-6 text-center border border-white/5 hover:border-white/15 transition-all duration-300 hover:scale-105 cursor-default group">
            <p className="text-4xl font-bold mb-2 text-gradient">{userReplies}</p>
            <p className="text-sm text-white/50 group-hover:text-white/70 transition-colors">Ответов</p>
          </div>
          <div className="glass rounded-2xl p-6 text-center border border-white/5 hover:border-red-500/20 transition-all duration-300 hover:scale-105 cursor-default group">
            <p className="text-4xl font-bold mb-2 bg-gradient-to-r from-red-400 to-pink-400 bg-clip-text text-transparent">{receivedLikes}</p>
            <p className="text-sm text-white/50 group-hover:text-white/70 transition-colors">Лайков</p>
          </div>
        </div>

        {/* Actions */}
        {!isEditing && (
          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleStartEdit}
              className="btn-secondary px-6 py-3 rounded-xl flex items-center gap-3 hover:scale-105 transition-all duration-300"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Редактировать
            </button>
            <a
              href={`https://steamcommunity.com/profiles/${currentUser.steamId64}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-gradient-to-r from-[#1b2838] to-[#2a475e] rounded-xl transition-all duration-300 flex items-center gap-3 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/10 border border-white/10"
            >
              {/* Steam icon */}
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a10 10 0 0 1 10 10 10 10 0 0 1-10 10c-4.6 0-8.45-3.08-9.64-7.27l3.83 1.58a2.84 2.84 0 0 0 2.78 2.27c1.56 0 2.83-1.27 2.83-2.83v-.13l3.4-2.43h.08c2.08 0 3.77-1.69 3.77-3.77s-1.69-3.77-3.77-3.77-3.77 1.69-3.77 3.77v.05l-2.37 3.46-.16-.01c-.55 0-1.07.16-1.5.44L2 10.08A10 10 0 0 1 12 2m6.28 8.58c0-1.38-1.13-2.52-2.52-2.52s-2.52 1.14-2.52 2.52 1.13 2.52 2.52 2.52 2.52-1.13 2.52-2.52m-9.95 5.25a1.89 1.89 0 0 1 0-2.67 1.89 1.89 0 0 1 2.67 0 1.89 1.89 0 0 1 0 2.67 1.89 1.89 0 0 1-2.67 0z"/>
              </svg>
              Steam профиль
            </a>
            <button
              onClick={logout}
              className="px-6 py-3 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500/20 transition-all duration-300 flex items-center gap-3 hover:scale-105 border border-red-500/20"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Выйти
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
