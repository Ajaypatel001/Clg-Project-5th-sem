export default function Card({ title, icon: Icon, children, className = '', onClick, bgImage }) {
  return (
    <div 
      className={`relative bg-white/95 dark:bg-farm-card/85 backdrop-blur-md rounded-2xl shadow-sm dark:shadow-xl border border-slate-200/80 dark:border-farm-border overflow-hidden hover:shadow-md dark:hover:shadow-[0_0_15px_rgba(44,253,154,0.1)] hover:border-emerald-300 dark:hover:border-farm-neon/30 transition-all duration-300 group ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      {bgImage && (
        <div className="absolute inset-0 z-0">
          <img 
            src={bgImage} 
            alt={title} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-5 dark:opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-white/90 via-white/75 to-transparent dark:from-farm-dark/90 dark:via-farm-dark/60 dark:to-transparent"></div>
        </div>
      )}
      
      <div className="relative z-10">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-farm-border flex items-center space-x-3 bg-slate-50/60 dark:bg-black/20 backdrop-blur-md">
          {Icon && (
            <div className="p-2 bg-emerald-50 dark:bg-farm-neon/10 rounded-lg group-hover:bg-emerald-100 dark:group-hover:bg-farm-neon/20 transition-colors">
               <Icon className="w-5 h-5 text-emerald-700 dark:text-farm-neon" />
            </div>
          )}
          <h3 className="font-semibold text-slate-900 dark:text-gray-100">{title}</h3>
        </div>
        <div className="p-5">
          {children}
        </div>
      </div>
    </div>
  );
}
