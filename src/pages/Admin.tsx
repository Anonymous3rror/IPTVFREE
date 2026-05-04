import { useState, useEffect } from 'react';
import { storage } from '@/services/storage';
import { AppSettings } from '@/types';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Trash2, Save, Unlock, LogOut, Key, Tv, Film, ShieldAlert, MoreHorizontal, User, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

export default function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    const s = storage.getSession();
    if (s) {
      setIsLoggedIn(true);
      setSession(s);
    }
    storage.getSettings().then(setSettings);
  }, []);

  const handleLogin = async () => {
    if (!loginForm.username || !loginForm.password) {
      toast.error('Enter both credentials');
      return;
    }
    if (await storage.setSession(loginForm.password, loginForm.username)) {
      const s = storage.getSession();
      if (s?.role !== 'admin') {
        storage.logout();
        toast.error('Access denied: Admin role required');
        return;
      }
      setIsLoggedIn(true);
      setSession(s);
      toast.success('Admin console unlocked');
    } else {
      toast.error('Invalid credentials');
    }
  };

  const handleLogout = () => {
    storage.logout();
    setIsLoggedIn(false);
    setSession(null);
  };

  const handleSave = async () => {
    if (!settings) return;
    // Filter empty URLs and ensure schema integrity
    const cleanedSettings = {
      ...settings,
      repositories: settings.repositories.map(repo => ({
        ...repo,
        items: repo.type === 'simple' 
          ? repo.items.filter(Boolean)
          : repo.items.filter((pl: any) => pl.name && pl.url)
      }))
    };
    await storage.saveSettings(cleanedSettings);
    setSettings(cleanedSettings);
    toast.success('System configuration saved');
  };

  const addUser = () => {
    if (!settings) return;
    const newUser: any = {
      id: Math.random().toString(36).substring(2, 9),
      username: '',
      password: '',
      role: 'user',
      createdAt: Date.now()
    };
    setSettings({
      ...settings,
      users: [...(settings.users || []), newUser]
    });
  };

  const removeUser = (id: string) => {
    if (!settings) return;
    if (settings.users.length <= 1) {
      toast.error('At least one user is required');
      return;
    }
    setSettings({
      ...settings,
      users: settings.users.filter(u => u.id !== id)
    });
  };

  const updateUser = (id: string, updates: any) => {
    if (!settings) return;
    setSettings({
      ...settings,
      users: settings.users.map(u => u.id === id ? { ...u, ...updates } : u)
    });
  };

  const addRepository = () => {
    if (!settings) return;
    const newRepo: any = {
      id: Math.random().toString(36).substring(2, 9),
      title: 'New Repository',
      description: 'Global content aggregation unit',
      type: 'simple',
      categoryType: 'others',
      items: [],
      iconType: 'other'
    };
    setSettings({
      ...settings,
      repositories: [...settings.repositories, newRepo]
    });
  };

  const deleteRepository = (id: string) => {
    if (!settings) return;
    setSettings({
      ...settings,
      repositories: settings.repositories.filter(r => r.id !== id)
    });
    toast.info('Repository removed from local state. Save to commit.');
  };

  const updateRepository = (id: string, updates: any) => {
    if (!settings) return;
    setSettings({
      ...settings,
      repositories: settings.repositories.map(r => r.id === id ? { ...r, ...updates } : r)
    });
  };

  if (!settings) return null;

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-primary opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-primary opacity-5 rounded-full blur-3xl"></div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-background border border-border p-10 rounded-3xl shadow-xl relative z-10"
        >
          <div className="text-center mb-10">
            <div className="bg-primary/20 mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
              <Unlock className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold font-display uppercase tracking-tight text-foreground">Admin Login</h1>
            <p className="text-muted-foreground text-[10px] uppercase tracking-widest mt-2 font-semibold">Authorized Management Terminal</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2 text-left">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Username</label>
              <Input
                placeholder="USERNAME"
                className="bg-muted/50 border-border h-12 rounded-xl text-center text-xs tracking-widest focus:ring-primary font-bold"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
              />
            </div>
            <div className="space-y-2 text-left">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Access Key</label>
              <Input
                type="password"
                placeholder="PASSWORD"
                className="bg-muted/50 border-border h-12 rounded-xl text-center text-xs tracking-widest focus:ring-primary font-bold"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
            <Button 
                onClick={handleLogin} 
                className="w-full h-12 rounded-xl uppercase tracking-[0.2em] font-bold mt-4"
            >
              Unlock Terminal
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-sans">
      <div className="container px-4 md:px-8 mx-auto py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-display font-extrabold tracking-tight uppercase text-foreground mb-3 flex items-center gap-4">
              <span className="w-2 h-10 bg-primary rounded-full"></span> Admin Terminal
            </h1>
            <p className="text-muted-foreground text-sm uppercase tracking-widest font-semibold">Playlist Control • Security Parameters • Platform Core</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="rounded-sm font-bold gap-2 active:scale-95 transition-transform border-border hover:bg-muted uppercase text-xs tracking-widest">
            <LogOut className="h-4 w-4" /> Disconnect
          </Button>
        </div>

        <Tabs defaultValue="playlists" className="space-y-12">
          <TabsList className="bg-muted p-1 rounded-xl h-12 w-full md:w-auto overflow-x-auto">
            <TabsTrigger value="playlists" className="rounded-xl font-bold px-8 uppercase text-[10px] tracking-widest gap-2">
                <Tv className="h-3 w-3" /> Repositories
            </TabsTrigger>
            <TabsTrigger value="users" className="rounded-xl font-bold px-8 uppercase text-[10px] tracking-widest gap-2">
                <User className="h-3 w-3" /> User Fleet
            </TabsTrigger>
          </TabsList>

          <TabsContent value="playlists" className="space-y-8">
             <div className="flex justify-between items-center bg-muted/30 p-6 rounded-3xl border border-border">
                <div>
                   <h3 className="font-bold uppercase tracking-tight text-sm">Repository Fleet</h3>
                   <p className="text-[10px] text-muted-foreground uppercase font-semibold tracking-widest mt-1">Manage all content aggregation points across the platform</p>
                </div>
                <Button onClick={addRepository} variant="outline" className="rounded-xl font-bold border-primary text-primary hover:bg-primary/5 uppercase text-xs tracking-tighter gap-2">
                   <Plus className="h-4 w-4" /> Deploy New Category
                </Button>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {settings.repositories.map((repo) => (
                   <RepositoryCard 
                      key={repo.id}
                      repository={repo}
                      onUpdate={(updates: any) => updateRepository(repo.id, updates)}
                      onDelete={() => deleteRepository(repo.id)}
                   />
                ))}
             </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-8">
            <div className="flex justify-between items-center bg-muted/30 p-6 rounded-3xl border border-border">
                <div>
                   <h3 className="font-bold uppercase tracking-tight text-sm">User Management</h3>
                   <p className="text-[10px] text-muted-foreground uppercase font-semibold tracking-widest mt-1">Configure authenticated access for restricted zones</p>
                </div>
                <Button onClick={addUser} variant="outline" className="rounded-xl font-bold border-primary text-primary hover:bg-primary/5 uppercase text-xs tracking-widest gap-2">
                   <UserPlus className="h-4 w-4" /> Provision User
                </Button>
             </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {settings.users?.map((u) => (
                  <motion.div
                    key={u.id}
                    layoutIdx={u.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                  >
                    <Card className="bg-card border-border shadow-sm rounded-3xl overflow-hidden">
                      <CardHeader className="pb-4 border-b border-border/50 mb-4 bg-muted/20">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-background rounded-xl shadow-sm text-primary">
                              <User className="h-4 w-4" />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">User Terminal</span>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => removeUser(u.id)}
                            className="text-red-500 hover:bg-red-500/10 h-8 w-8 rounded-full"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Username</label>
                          <Input 
                            value={u.username} 
                            onChange={e => updateUser(u.id, { username: e.target.value })}
                            className="h-10 rounded-xl bg-muted/30 border-border text-sm font-bold"
                            placeholder="Enter username"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Password</label>
                          <Input 
                            type="password"
                            value={u.password} 
                            onChange={e => updateUser(u.id, { password: e.target.value })}
                            className="h-10 rounded-xl bg-muted/30 border-border text-sm font-mono"
                            placeholder="Enter password"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Role Permission</label>
                          <select
                            value={u.role}
                            onChange={e => updateUser(u.id, { role: e.target.value })}
                            className="w-full h-10 rounded-xl bg-muted/30 border border-border px-3 text-[10px] font-bold uppercase tracking-widest outline-none"
                          >
                            <option value="admin">System Admin</option>
                            <option value="user">Standard User</option>
                          </select>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </TabsContent>

          <div className="flex justify-center pt-8 sticky bottom-8">
            <Button 
                onClick={handleSave} 
                className="primary-button h-16 px-16 shadow-green-lg tracking-[0.2em]"
            >
              <Save className="h-5 w-5 mr-2" /> Commit System Changes
            </Button>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

function RepositoryCard({ repository, onUpdate, onDelete }: any) {
  const addItem = () => {
    const newItem = repository.type === 'simple' ? '' : { name: '', url: '' };
    onUpdate({ items: [...repository.items, newItem] });
  };

  const removeItem = (i: number) => {
    onUpdate({ items: repository.items.filter((_: any, idx: number) => idx !== i) });
  };

  const updateItem = (i: number, val: any) => {
    const next = [...repository.items];
    next[i] = val;
    onUpdate({ items: next });
  };

  const updateNamedItem = (i: number, key: string, val: string) => {
    const next = [...repository.items];
    next[i] = { ...next[i], [key]: val };
    onUpdate({ items: next });
  };

  const iconMap: any = {
    tv: <Tv className="h-5 w-5 text-blue-500" />,
    film: <Film className="h-5 w-5 text-purple-500" />,
    adult: <ShieldAlert className="h-5 w-5 text-red-500" />,
    other: <MoreHorizontal className="h-5 w-5 text-orange-500" />
  };

  return (
    <Card className="bg-background border-border shadow-sm rounded-md overflow-hidden flex flex-col">
      <CardHeader className="bg-muted/50 border-b border-border space-y-4">
        <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
                <div className="p-2 bg-background rounded-md shadow-sm text-primary">
                    {iconMap[repository.iconType || 'other']}
                </div>
                <div>
                   <Input 
                      value={repository.title} 
                      onChange={e => onUpdate({ title: e.target.value })}
                      className="h-8 font-display font-extrabold text-sm uppercase tracking-wider border-none bg-transparent p-0 focus-visible:ring-0"
                   />
                </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onDelete} className="text-muted-foreground hover:text-red-500 h-8 w-8">
               <Trash2 className="h-4 w-4" />
            </Button>
        </div>
        
        <div className="space-y-3">
            <Input 
                value={repository.description} 
                onChange={e => onUpdate({ description: e.target.value })}
                className="text-[10px] uppercase font-semibold tracking-widest opacity-60 bg-transparent border-none h-auto p-0 focus-visible:ring-0"
                placeholder="Description"
            />
            
            <div className="flex gap-2">
                <select 
                    value={repository.type} 
                    onChange={e => onUpdate({ type: e.target.value, items: [] })}
                    className="flex-1 bg-background border border-border rounded-sm px-2 py-1 text-[10px] font-bold uppercase tracking-widest outline-none"
                >
                    <option value="simple">Direct URL List</option>
                    <option value="named">Categorized IDs</option>
                </select>
                
                <select 
                    value={repository.categoryType} 
                    onChange={e => onUpdate({ categoryType: e.target.value })}
                    className="flex-1 bg-background border border-border rounded-sm px-2 py-1 text-[10px] font-bold uppercase tracking-widest outline-none"
                >
                    <option value="tv">Live TV Hub</option>
                    <option value="movie">Cinema Hall</option>
                    <option value="adult">Restricted Zone</option>
                    <option value="others">Miscellaneous</option>
                </select>

                <select 
                    value={repository.iconType} 
                    onChange={e => onUpdate({ iconType: e.target.value })}
                    className="bg-background border border-border rounded-sm px-2 py-1 text-[10px] font-bold uppercase underline outline-none"
                >
                    <option value="tv">TV</option>
                    <option value="film">Film</option>
                    <option value="adult">Sec</option>
                    <option value="other">Misc</option>
                </select>
            </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6 space-y-4 flex-1">
        {(repository.items || []).map((item: any, i: number) => (
          <div key={i} className="flex gap-2 items-start">
            {repository.type === 'simple' ? (
                <Input 
                    value={item} 
                    onChange={(e) => updateItem(i, e.target.value)} 
                    placeholder="https://..."
                    className="rounded-sm border-border bg-muted/20 h-10 text-sm font-mono flex-1"
                />
            ) : (
                <div className="flex flex-col sm:flex-row gap-2 flex-1">
                    <Input 
                        value={item.name} 
                        onChange={(e) => updateNamedItem(i, 'name', e.target.value)} 
                        placeholder="Label" 
                        className="rounded-sm border-border bg-muted/20 h-10 flex-1 text-sm font-bold uppercase tracking-tight"
                    />
                    <Input 
                        value={item.url} 
                        onChange={(e) => updateNamedItem(i, 'url', e.target.value)} 
                        placeholder="URL" 
                        className="rounded-sm border-border bg-muted/20 h-10 flex-[2] text-sm font-mono"
                    />
                </div>
            )}
            <Button variant="ghost" size="icon" onClick={() => removeItem(i)} className="text-red-500 hover:bg-red-50 h-10 w-10 rounded-sm shrink-0">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        
        <Button variant="outline" onClick={addItem} className="w-full h-10 border-dashed border rounded-sm hover:bg-muted font-bold text-[10px] uppercase tracking-widest gap-2">
          <Plus className="h-3 w-3" /> Add Link Entry
        </Button>
      </CardContent>
    </Card>
  );
}
