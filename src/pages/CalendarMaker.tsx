import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronLeft, ChevronRight, Printer, Download, Calendar as CalendarIcon, 
  Plus, Trash2, Settings2, Moon, Sun, Gift, Bell, Globe, 
  Image as ImageIcon, Palette, Type, Languages, Shield
} from 'lucide-react';

type EventType = 'event' | 'birthday' | 'holiday' | 'reminder' | 'lunar';

type CalendarItem = {
  id: string;
  date: string; // ISO format YYYY-MM-DD
  title: string;
  color: string;
  type: EventType;
};

type Theme = 'plain' | 'religious' | 'zodiac';

export function CalendarMaker() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [items, setItems] = useState<CalendarItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  
  // Settings State
  const [theme, setTheme] = useState<Theme>('plain');
  const [dateFontSize, setDateFontSize] = useState(24); // Font size in pixels
  const [showHolidays, setShowHolidays] = useState(true);
  const [showLunar, setShowLunar] = useState(true);
  const [language, setLanguage] = useState('en-US');
  const [country, setCountry] = useState('US');
  const [showSettings, setShowSettings] = useState(false);

  // Sidebar Form State
  const [sidebarTitle, setSidebarTitle] = useState('');
  const [sidebarDate, setSidebarDate] = useState('');
  const [sidebarType, setSidebarType] = useState<EventType>('birthday');

  // Form State
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemColor, setNewItemColor] = useState('#3b82f6');
  const [newItemType, setNewItemType] = useState<EventType>('event');

  const monthNames = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(language, { month: 'long' });
    return Array.from({ length: 12 }, (_, i) => formatter.format(new Date(2000, i, 1)));
  }, [language]);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const totalDays = daysInMonth(year, month);
    const startDay = firstDayOfMonth(year, month);
    
    const days = [];
    for (let i = 0; i < startDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= totalDays; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  }, [currentDate]);

  // Simplified Lunar Phase (Full Moon calculation)
  // Reference: Jan 10, 2020 was a full moon
  const isFullMoon = (date: Date) => {
    const lp = 2551443; // Lunar period in seconds
    const now = date.getTime() / 1000;
    const phase = ((now - 1578632400) % lp) / lp;
    return phase < 0.03 || phase > 0.97;
  };

  // Simplified Holiday Logic
  const getHolidays = (year: number, month: number) => {
    if (!showHolidays) return [];
    const holidays: { date: string, title: string }[] = [];
    
    // Example holidays for US
    if (country === 'US') {
      if (month === 0) holidays.push({ date: `${year}-01-01`, title: "New Year's Day" });
      if (month === 6) holidays.push({ date: `${year}-07-04`, title: "Independence Day" });
      if (month === 11) holidays.push({ date: `${year}-12-25`, title: "Christmas Day" });
    }
    // Example holidays for Thailand
    if (country === 'TH') {
      if (month === 0) holidays.push({ date: `${year}-01-01`, title: "New Year's Day" });
      if (month === 3) holidays.push({ date: `${year}-04-13`, title: "Songkran Festival" });
      if (month === 4) holidays.push({ date: `${year}-05-04`, title: "Coronation Day" });
      if (month === 6) holidays.push({ date: `${year}-07-28`, title: "King's Birthday" });
      if (month === 7) holidays.push({ date: `${year}-08-12`, title: "Mother's Day" });
      if (month === 9) holidays.push({ date: `${year}-10-13`, title: "King Rama IX Memorial" });
      if (month === 11) holidays.push({ date: `${year}-12-05`, title: "Father's Day" });
    }
    // Example holidays for China
    if (country === 'CN') {
      if (month === 0) holidays.push({ date: `${year}-01-01`, title: "New Year's Day" });
      if (month === 4) holidays.push({ date: `${year}-05-01`, title: "Labor Day" });
      if (month === 9) holidays.push({ date: `${year}-10-01`, title: "National Day" });
    }
    // Example holidays for UK
    if (country === 'GB') {
      if (month === 0) holidays.push({ date: `${year}-01-01`, title: "New Year's Day" });
      if (month === 11) {
        holidays.push({ date: `${year}-12-25`, title: "Christmas Day" });
        holidays.push({ date: `${year}-12-26`, title: "Boxing Day" });
      }
    }
    // Example holidays for Philippines
    if (country === 'PH') {
      if (month === 0) holidays.push({ date: `${year}-01-01`, title: "New Year's Day" });
      if (month === 3) {
        holidays.push({ date: `${year}-04-09`, title: "Araw ng Kagitingan" });
        holidays.push({ date: `${year}-04-13`, title: "Maundy Thursday" });
        holidays.push({ date: `${year}-04-14`, title: "Good Friday" });
      }
      if (month === 4) holidays.push({ date: `${year}-05-01`, title: "Labor Day" });
      if (month === 5) holidays.push({ date: `${year}-06-12`, title: "Independence Day" });
      if (month === 7) holidays.push({ date: `${year}-08-21`, title: "Ninoy Aquino Day" });
      if (month === 10) holidays.push({ date: `${year}-11-01`, title: "All Saints' Day" });
      if (month === 11) {
        holidays.push({ date: `${year}-12-25`, title: "Christmas Day" });
        holidays.push({ date: `${year}-12-30`, title: "Rizal Day" });
      }
    }
    
    return holidays;
  };

  const currentHolidays = useMemo(() => getHolidays(currentDate.getFullYear(), currentDate.getMonth()), [currentDate, country, showHolidays]);

  const zodiacInfo = useMemo(() => {
    const animals = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    // (year - 1900) % 12 gives correct index for Rat at 0
    const index = (year - 1900) % 12;
    const animal = animals[index];
    
    // Seed includes year and month for monthly variety
    const seed = `chinese-zodiac-${animal}-traditional-art-${year}-${month}`;
    
    return {
      animal,
      image: `https://picsum.photos/seed/${seed}/1200/300`
    };
  }, [currentDate]);

  const religiousBanner = useMemo(() => {
    const themes = [
      "Jesus-Christ-Sacred-Heart", "Virgin-Mary-Madonna", "Saint-Peter-Apostle", 
      "Saint-Paul-Cathedral", "Saint-Francis-Assisi", "Saint-Therese-Lisieux", 
      "Saint-Anthony-Padua", "Saint-Jude-Thaddeus", "Saint-Joseph-Worker", 
      "Saint-Michael-Archangel", "Saint-Benedict-Abbot", "Saint-Christopher-Traveler"
    ];
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    const theme = themes[month % themes.length];
    const seed = `religious-relic-${theme}-${year}-${month}`;
    return `https://picsum.photos/seed/${seed}/1200/300`;
  }, [currentDate]);

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleDateClick = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    setSelectedDate(dateStr);
    setShowModal(true);
  };

  const addItem = () => {
    if (newItemTitle && selectedDate) {
      const newItem: CalendarItem = {
        id: Math.random().toString(36).substr(2, 9),
        date: selectedDate,
        title: newItemTitle,
        color: newItemColor,
        type: newItemType
      };
      setItems([...items, newItem]);
      setNewItemTitle('');
      setShowModal(false);
    }
  };

  const addSidebarItem = () => {
    if (sidebarTitle && sidebarDate) {
      const colorMap = {
        event: '#3b82f6',
        birthday: '#ec4899',
        reminder: '#f97316',
        holiday: '#ef4444',
        lunar: '#8b5cf6'
      };
      const newItem: CalendarItem = {
        id: Math.random().toString(36).substr(2, 9),
        date: sidebarDate,
        title: sidebarTitle,
        color: colorMap[sidebarType],
        type: sidebarType
      };
      setItems([...items, newItem]);
      setSidebarTitle('');
      setSidebarDate('');
    }
  };

  const deleteItem = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  const handlePrint = () => {
    window.print();
  };

  const fontSize = `${dateFontSize}px`;

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Settings Sidebar */}
        <div className={`lg:w-80 space-y-6 print:hidden ${showSettings ? 'block' : 'hidden lg:block'}`}>
          <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 sticky top-24">
            <div className="flex items-center gap-2 mb-6">
              <Settings2 className="text-blue-600" size={20} />
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Calendar Settings</h2>
            </div>

            <div className="space-y-6">
              {/* Theme Selection */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  <Palette size={16} /> Theme Category
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { id: 'plain', label: 'Plain Standard', icon: Sun },
                    { id: 'religious', label: 'Religious Relic', icon: Shield },
                    { id: 'zodiac', label: 'Chinese Zodiac', icon: Globe }
                  ].map(t => (
                    <button
                      key={t.id}
                      onClick={() => setTheme(t.id as Theme)}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${theme === t.id ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100'}`}
                    >
                      <t.icon size={16} /> {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size Slider */}
              <div>
                <label className="flex items-center justify-between text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  <span className="flex items-center gap-2"><Type size={16} /> Date Font Size</span>
                  <span className="text-xs text-blue-600 font-bold">{dateFontSize}px</span>
                </label>
                <input 
                  type="range" 
                  min="12" 
                  max="64" 
                  value={dateFontSize} 
                  onChange={e => setDateFontSize(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between mt-1">
                  <span className="text-[10px] text-gray-400">Small</span>
                  <span className="text-[10px] text-gray-400">Large</span>
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-3">
                <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800 cursor-pointer">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Show Holidays</span>
                  <input type="checkbox" checked={showHolidays} onChange={e => setShowHolidays(e.target.checked)} className="w-4 h-4 text-blue-600 rounded" />
                </label>
                <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800 cursor-pointer">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Show Full Moon</span>
                  <input type="checkbox" checked={showLunar} onChange={e => setShowLunar(e.target.checked)} className="w-4 h-4 text-blue-600 rounded" />
                </label>
              </div>

              {/* Localization */}
              <div className="space-y-3">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Languages size={16} /> Language
                  </label>
                  <select 
                    value={language} 
                    onChange={e => setLanguage(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border-none rounded-xl text-sm outline-none"
                  >
                    <option value="en-US">English (US)</option>
                    <option value="th-TH">Thai (ไทย)</option>
                    <option value="zh-CN">Chinese (简体中文)</option>
                    <option value="es-ES">Spanish</option>
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Globe size={16} /> Country (Holidays)
                  </label>
                  <select 
                    value={country} 
                    onChange={e => setCountry(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border-none rounded-xl text-sm outline-none"
                  >
                    <option value="US">United States</option>
                    <option value="TH">Thailand</option>
                    <option value="CN">China</option>
                    <option value="GB">United Kingdom</option>
                    <option value="PH">Philippines</option>
                  </select>
                </div>
              </div>

              {/* Quick Add Entry */}
              <div className="pt-6 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2 mb-4">
                  <Plus className="text-green-600" size={18} />
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">Quick Add Entry</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    {(['birthday', 'reminder'] as EventType[]).map(type => (
                      <button
                        key={type}
                        onClick={() => setSidebarType(type)}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 ${sidebarType === type ? 'bg-blue-600 text-white' : 'bg-gray-50 dark:bg-gray-800 text-gray-500'}`}
                      >
                        {type === 'birthday' ? <Gift size={12} /> : <Bell size={12} />}
                        {type}
                      </button>
                    ))}
                  </div>
                  <input 
                    type="text"
                    placeholder="Title..."
                    value={sidebarTitle}
                    onChange={e => setSidebarTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border-none rounded-xl text-sm outline-none text-gray-900 dark:text-white"
                  />
                  <input 
                    type="date"
                    value={sidebarDate}
                    onChange={e => setSidebarDate(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border-none rounded-xl text-sm outline-none text-gray-900 dark:text-white"
                  />
                  <button
                    onClick={addSidebarItem}
                    disabled={!sidebarTitle || !sidebarDate}
                    className="w-full py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 dark:disabled:bg-gray-800 text-white rounded-xl text-sm font-bold transition-colors"
                  >
                    Add to Calendar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Calendar Area */}
        <div className="flex-1 space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-800 overflow-hidden print:shadow-none print:border-none">
            
            {/* Theme Banner */}
            {theme !== 'plain' && (
              <div className="relative h-40 md:h-48 overflow-hidden">
                <img 
                  src={theme === 'zodiac' ? zodiacInfo.image : religiousBanner} 
                  alt="Theme Banner"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-6">
                  <div className="text-white">
                    {theme === 'zodiac' && (
                      <>
                        <span className="text-xs font-bold uppercase tracking-widest text-blue-400 opacity-80">Year of the</span>
                        <h2 className="text-3xl font-black tracking-tight">{zodiacInfo.animal}</h2>
                      </>
                    )}
                    {theme === 'religious' && (
                      <>
                        <span className="text-xs font-bold uppercase tracking-widest text-yellow-400 opacity-80">Sacred Relics</span>
                        <h2 className="text-3xl font-black tracking-tight">Spiritual Journey</h2>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Header */}
            <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-gray-900 print:hidden">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setShowSettings(!showSettings)}
                  className="lg:hidden p-2 bg-gray-100 dark:bg-gray-800 rounded-xl text-gray-600"
                >
                  <Settings2 size={20} />
                </button>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h1>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
                  <button onClick={prevMonth} className="p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-all"><ChevronLeft size={20} /></button>
                  <button onClick={() => setCurrentDate(new Date())} className="px-4 py-1 text-sm font-bold">Today</button>
                  <button onClick={nextMonth} className="p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-all"><ChevronRight size={20} /></button>
                </div>
                <button onClick={handlePrint} className="p-2.5 bg-gray-100 dark:bg-gray-800 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-gray-200 transition-colors"><Printer size={20} /></button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 border-l border-t border-gray-100 dark:border-gray-800">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="p-4 text-center font-bold text-[10px] uppercase tracking-widest text-gray-400 dark:text-gray-500 border-r border-b border-gray-100 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-800/10">
                  {day}
                </div>
              ))}
              
              {calendarDays.map((date, index) => {
                const dateStr = date?.toISOString().split('T')[0];
                const dayItems = items.filter(i => i.date === dateStr);
                const dayHolidays = currentHolidays.filter(h => h.date === dateStr);
                const isToday = date && date.toDateString() === new Date().toDateString();
                const isFull = date && showLunar && isFullMoon(date);

                return (
                  <div 
                    key={index} 
                    onClick={() => date && handleDateClick(date)}
                    className={`p-2 border-r border-b border-gray-100 dark:border-gray-800 transition-colors min-h-[120px] ${date ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/30' : 'bg-gray-50/10 dark:bg-gray-800/5'}`}
                  >
                    {date && (
                      <>
                        <div className="flex justify-between items-start mb-1">
                          <span 
                            style={{ fontSize: fontSize }}
                            className={`font-bold w-auto min-w-[1.75rem] h-auto min-h-[1.75rem] flex items-center justify-center rounded-full px-1 ${isToday ? 'bg-blue-600 text-white' : 'text-gray-700 dark:text-gray-300'}`}
                          >
                            {date.getDate()}
                          </span>
                          {isFull && (
                            <div className="text-yellow-500 animate-pulse" title="Full Moon">
                              <Moon size={14} fill="currentColor" />
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-1">
                          {dayHolidays.map((h, i) => (
                            <div key={i} className="px-1.5 py-0.5 bg-red-50 dark:bg-red-900/20 border-l-2 border-red-500 text-[9px] font-bold text-red-700 dark:text-red-400 truncate">
                              {h.title}
                            </div>
                          ))}
                          {dayItems.map(item => (
                            <div 
                              key={item.id}
                              style={{ backgroundColor: item.color + '15', borderLeft: `2px solid ${item.color}` }}
                              className="px-1.5 py-0.5 rounded text-[9px] font-medium text-gray-700 dark:text-gray-200 truncate group relative flex items-center gap-1"
                            >
                              {item.type === 'birthday' && <Gift size={8} className="text-pink-500" />}
                              {item.type === 'reminder' && <Bell size={8} className="text-orange-500" />}
                              {item.type === 'lunar' && <Moon size={8} className="text-purple-500" />}
                              {item.title}
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteItem(item.id);
                                }}
                                className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity print:hidden"
                              >
                                <Trash2 size={10} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Entry Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-800 w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Add Entry</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                <Plus className="rotate-45" size={24} />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Entry Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'event', label: 'Event', icon: CalendarIcon, color: '#3b82f6' },
                    { id: 'birthday', label: 'Birthday', icon: Gift, color: '#ec4899' },
                    { id: 'reminder', label: 'Reminder', icon: Bell, color: '#f97316' },
                    { id: 'lunar', label: 'Lunar', icon: Moon, color: '#8b5cf6' }
                  ].map(t => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setNewItemType(t.id as EventType);
                        setNewItemColor(t.color);
                      }}
                      className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${newItemType === t.id ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-100 dark:border-gray-800 hover:border-gray-200'}`}
                    >
                      <t.icon size={20} className={newItemType === t.id ? 'text-blue-600' : 'text-gray-400'} />
                      <span className="text-[10px] font-bold uppercase tracking-wider">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Title</label>
                <input 
                  type="text"
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
                  placeholder={`e.g., ${newItemType === 'birthday' ? "John's Birthday" : 'Meeting'}`}
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Color Label</label>
                <div className="flex gap-3">
                  {['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'].map(color => (
                    <button
                      key={color}
                      onClick={() => setNewItemColor(color)}
                      className={`w-8 h-8 rounded-full transition-transform ${newItemColor === color ? 'scale-125 ring-2 ring-offset-2 ring-blue-500' : 'hover:scale-110'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="p-6 bg-gray-50 dark:bg-gray-800/50 flex gap-3">
              <button 
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-700 dark:text-gray-200 font-bold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={addItem}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-colors"
              >
                Add Entry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page { size: landscape; margin: 10mm; }
          body { background: white !important; padding: 0 !important; margin: 0 !important; }
          nav, footer, .print-hidden, .lg\\:w-80, button { display: none !important; }
          .max-w-\\[1400px\\] { max-width: 100% !important; margin: 0 !important; padding: 0 !important; }
          .bg-white { background: white !important; }
          .border-gray-100, .dark\\:border-gray-800 { border-color: #ddd !important; }
          .text-gray-900, .dark\\:text-white { color: black !important; }
          .h-40, .h-48 { height: 120px !important; }
          .grid { border-color: #ccc !important; }
          .grid-cols-7 > div { min-height: 120px !important; }
          .grid-cols-7 span { font-size: ${fontSize} !important; }
          .shadow-xl, .shadow-sm { shadow: none !important; box-shadow: none !important; }
          .rounded-3xl { border-radius: 0 !important; }
        }
      `}} />
    </div>
  );
}

