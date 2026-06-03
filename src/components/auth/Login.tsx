import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, Shield, Zap, Layout, ExternalLink, Mail, Lock, UserPlus, ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { cn } from '@/lib/utils';
import { loginWithGoogle, auth, db } from '../../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { useAppStore } from '../../stores/useAppStore';

export function Login() {
  const [isAdmin, setIsAdmin] = React.useState(true);
  const [isSignUp, setIsSignUp] = React.useState(false);
  const [showForgot, setShowForgot] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [name, setName] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);

  // Clear errors when typing
  React.useEffect(() => {
    setServerError(null);
  }, [email, password, name, isSignUp]);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      await loginWithGoogle();
      toast.success(`Successfully signed in as ${isAdmin ? 'Admin' : 'Staff'}`);
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
        toast.info('Sign-in cancelled. Ensure popups are allowed.');
      } else if (error.code === 'auth/operation-not-allowed') {
        toast.error('Firebase Auth providers not enabled.');
        setServerError('Please enable Email/Password and Google sign-in in your Firebase Console (Authentication > Sign-in method).');
      } else {
        toast.error('Failed to sign in.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setIsLoading(true);
    setServerError(null);
    const store = useAppStore.getState();
    const trimmedEmail = email.trim().toLowerCase();

    try {
      if (isSignUp) {
        if (!name) {
          toast.error('Please enter your full name');
          setIsLoading(false);
          return;
        }
        
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          await updateProfile(userCredential.user, { displayName: name });
          
          const assignedRole = isAdmin ? 'Admin' : 'Staff';
          
          // Save user role and info to Firestore
          await setDoc(doc(db, 'users', userCredential.user.uid), {
            uid: userCredential.user.uid,
            email: email,
            displayName: name,
            role: assignedRole,
            createdAt: new Date().toISOString()
          });
          
          toast.success(`Account created successfully as ${assignedRole}!`);
        } catch (regError: any) {
          console.warn("Firebase SignUp failed, falling back to local registration:", regError);
          
          // Local fallback registration
          let matched = store.members.find(m => m.email.toLowerCase() === trimmedEmail);
          const assignedRole = isAdmin ? 'Admin' : 'Staff';
          
          if (!matched) {
            const newMember = {
              id: Math.random().toString(36).substring(2, 9),
              name: name,
              role: assignedRole,
              email: trimmedEmail,
              phone: '+910000000000',
              password: password,
              isActive: true,
              isDeleted: false,
              permissions: {
                dashboard: true,
                projects: true,
                projectManagement: true,
                kanbanBoard: true,
                aiWorkspace: true,
                settings: true,
                budget: true
              }
            };
            store.addMember(newMember);
            matched = newMember;
          }
          store.setCurrentUserId(matched.id);
          useAppStore.setState({ currentUserRole: assignedRole as any });
          toast.success(`Registered and signed in locally as ${assignedRole}! (Offline Mode)`);
        }
      } else {
        // Sign-in fallback strategy
        let matchedMember = store.members.find(
          m => m.email.toLowerCase() === trimmedEmail && !m.isDeleted
        );
 
        // ... (demo account creation stays the same for demo purposes)
 
        if (matchedMember) {
          const isPasswordValid = matchedMember.password === password;
          
          if (!isAdmin) {
            // Staff Portal Login fallback - require only password
            if (isPasswordValid) {
              store.setCurrentUserId(matchedMember.id);
              useAppStore.setState({ currentUserRole: (matchedMember.role === 'Admin' ? 'Admin' : 'Staff') });
              toast.success(`Signed in successfully as Staff: ${matchedMember.name}!`);
              setIsLoading(false);
              return;
            } else {
              toast.error(`Invalid credentials. Please try again.`);
              setIsLoading(false);
              return;
            }
          } else {
            // Admin Portal Login fallback
            if (isPasswordValid) {
              // Only allow logging in as Admin if the member actually has Admin role
              if (matchedMember.role !== 'Admin') {
                toast.error('You do not have Administrator privileges.');
                setIsLoading(false);
                return;
              }
              store.setCurrentUserId(matchedMember.id);
              useAppStore.setState({ currentUserRole: 'Admin' });
              toast.success(`Signed in successfully as Admin: ${matchedMember.name}!`);
              setIsLoading(false);
              return;
            } else {
              toast.error(`Invalid password for Admin. Please try again.`);
              setIsLoading(false);
              return;
            }
          }
        }
 
        // Try traditional Firebase sign-in from database
        try {
          await signInWithEmailAndPassword(auth, email, password);
          toast.success(`Signed in successfully!`);
        } catch (fbError: any) {
          throw fbError;
        }
      }
    } catch (error: any) {
      let msg = 'Authentication failed.';
      let description = undefined;
 
      switch (error.code) {
        case 'auth/user-not-found':
          msg = 'Account not found.';
          description = 'This email is not registered. Click REGISTER to create an account.';
          break;
        case 'auth/wrong-password':
          msg = 'Incorrect password.';
          description = 'Please check your password and try again.';
          break;
        case 'auth/invalid-credential':
          msg = 'Invalid login details.';
          description = 'The email or password you entered is incorrect. Please register if you are new.';
          break;
        case 'auth/email-already-in-use':
          msg = 'Email already in use.';
          description = 'An account with this email already exists. Try signing in instead.';
          break;
        case 'auth/weak-password':
          msg = 'Password too weak.';
          description = 'Password should be at least 6 characters.';
          break;
        case 'auth/invalid-email':
          msg = 'Invalid email format.';
          break;
        case 'auth/operation-not-allowed':
          msg = 'Sign-in method disabled.';
          description = 'Check Firebase Console settings.';
          setServerError('Firebase Error: Email/Password login is not enabled. Check Authentication > Sign-in method in Firebase console.');
          break;
      }
      
      toast.error(msg, { description, duration: 4000 });
      
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (role: 'Admin' | 'Staff') => {
    setIsLoading(true);
    setServerError(null);
    const demoEmail = role === 'Admin' ? 'admin@nichekala.com' : 'staff@nichekala.com';
    const demoPass = 'nichekala123';
    const demoName = role === 'Admin' ? 'System Admin' : 'Staff Member';

    try {
      // Step 1: Try to sign in first with Firebase
      try {
        await signInWithEmailAndPassword(auth, demoEmail, demoPass);
        toast.success(`Logged in as Demo ${role}`);
      } catch (loginError: any) {
        
        // If sign in fails because user doesn't exist, try to create them
        if (loginError.code === 'auth/user-not-found' || loginError.code === 'auth/invalid-credential') {
          try {
            const userCredential = await createUserWithEmailAndPassword(auth, demoEmail, demoPass);
            await updateProfile(userCredential.user, { displayName: demoName });
            
            await setDoc(doc(db, 'users', userCredential.user.uid), {
              uid: userCredential.user.uid,
              email: demoEmail,
              displayName: demoName,
              role: role,
              memo: "Default Demo Account",
              createdAt: new Date().toISOString()
            });
            toast.success(`Demo ${role} account created and logged in!`);
            return;
          } catch (regError: any) {
            console.warn('Demo Firebase Registration failed:', regError);
          }
        }
        
        // Fallback: Enable local session if Firebase Auth throws any credentials or already-in-use exception
        const store = useAppStore.getState();
        const existingMember = store.members.find(m => m.email.toLowerCase() === demoEmail.toLowerCase());
        
        if (!existingMember) {
          // Put them into standard local store
          const newMember = {
            id: role === 'Admin' ? 'admin-system-id' : 'staff-demo-id',
            name: demoName,
            role: role,
            email: demoEmail,
            phone: '+910000000000',
            pin: '1234',
            password: '1234',
            isActive: true,
            isDeleted: false,
            permissions: {
              dashboard: true,
              projects: true,
              projectManagement: true,
              kanbanBoard: true,
              aiWorkspace: true,
              settings: true,
              budget: true
            }
          };
          store.addMember(newMember);
          store.setCurrentUserId(newMember.id);
        } else {
          store.setCurrentUserId(existingMember.id);
        }
        
        useAppStore.setState({ currentUserRole: role });
        toast.success(`Logged in locally as Demo ${role} (Offline Session enabled)`);
      }
    } catch (error: any) {
      toast.error('Demo login failed. Please register manually.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!email) {
      toast.error('Please enter your email address first');
      return;
    }
    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      toast.success('Password reset email sent!');
      setShowForgot(false);
    } catch (error: any) {
      toast.error('Failed to send reset email.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-black relative overflow-hidden p-4">
      {/* Background patterns */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
        style={{ backgroundImage: `radial-gradient(#fff 1px, transparent 1px)`, backgroundSize: '24px 24px' }} 
      />
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-pink-500/10 via-black to-pink-500/5 -z-10" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[440px] bg-black rounded-3xl border border-white/10 shadow-2xl shadow-black p-8 relative overflow-hidden"
      >
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-white rounded-xl shadow-xl shadow-white/10">
              <Shield className="w-6 h-6 text-black" />
            </div>
            <div className="text-right">
              <h1 className="text-2xl font-black text-white tracking-tighter uppercase italic">
                Nichekala
              </h1>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-none">Workspace</p>
            </div>
          </div>

          {serverError && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-black uppercase leading-relaxed text-center"
            >
              {serverError}
            </motion.div>
          )}

          <div className="flex bg-white/5 p-1 rounded-xl">
            <button 
              onClick={() => setIsAdmin(true)}
              className={cn(
                "flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all",
                isAdmin ? "bg-white text-black shadow-lg shadow-white/10" : "text-gray-500 hover:text-white"
              )}
            >
              Admin Portal
            </button>
            <button 
              onClick={() => setIsAdmin(false)}
              className={cn(
                "flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all",
                !isAdmin ? "bg-pink-600 text-white shadow-lg shadow-pink-600/10" : "text-gray-500 hover:text-white"
              )}
            >
              Staff Portal
            </button>
          </div>

          <AnimatePresence mode="wait">
            {showForgot ? (
              <motion.div 
                key="forgot"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <h2 className="text-2xl font-black text-white tracking-tight italic uppercase">Forgot Password?</h2>
                  <p className="text-sm text-gray-500 font-medium italic">Enter your email and we'll send you a link to reset your password.</p>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-600">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <Input 
                        type="email" 
                        placeholder="address@company.com" 
                        className="pl-10 h-12 bg-white/5 border-white/10 text-white focus:bg-white/10 rounded-xl placeholder:text-gray-700 italic font-bold"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full h-12 bg-white hover:bg-gray-200 text-black font-black uppercase tracking-widest italic rounded-xl gap-2 shadow-xl shadow-white/10"
                    onClick={handlePasswordReset}
                    disabled={isLoading}
                  >
                    Send Reset Link
                  </Button>
                  
                  <button 
                    onClick={() => setShowForgot(false)}
                    className="text-xs font-black text-pink-500 uppercase tracking-widest hover:text-white w-full text-center italic transition-colors"
                  >
                    Back to Sign In
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="auth"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <h2 className="text-2xl font-black text-white tracking-tight italic uppercase">
                    {isSignUp ? 'Create your Account' : 'Welcome Back'}
                  </h2>
                  <p className="text-sm text-gray-500 font-medium italic">
                    {isSignUp ? 'Join the workspace today.' : 'Sign in to continue to your workspace.'}
                  </p>
                </div>

                <form onSubmit={handleEmailAuth} className="space-y-4">
                  {isSignUp && (
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-600">FullName</Label>
                      <div className="relative">
                        <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <Input 
                          placeholder="Your Name" 
                          className="pl-10 h-12 bg-white/5 border-white/10 text-white focus:bg-white/10 rounded-xl placeholder:text-gray-700 italic font-bold"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-600">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <Input 
                        type="email" 
                        placeholder="address@company.com" 
                        className="pl-10 h-12 bg-white/5 border-white/10 text-white focus:bg-white/10 rounded-xl placeholder:text-gray-700 italic font-bold"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>


                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-600">Password</Label>
                      {!isSignUp && (
                        <button 
                          type="button"
                          onClick={() => setShowForgot(true)}
                          className="text-[10px] font-black text-pink-500 uppercase tracking-widest hover:text-white italic transition-colors"
                        >
                          Forgot?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <Input 
                        type={showPassword ? "text" : "password"} 
                        placeholder="••••••••" 
                        className="pl-10 h-12 bg-white/5 border-white/10 text-white focus:bg-white/10 rounded-xl pr-10 placeholder:text-gray-700 italic font-bold"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                      >
                        {showPassword ? (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <Button 
                    type="submit"
                    className="w-full h-12 bg-white hover:bg-gray-200 text-black font-black uppercase tracking-widest italic rounded-xl gap-2 shadow-xl shadow-white/10"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    ) : (
                      <>
                        {isSignUp ? 'REGISTER' : 'SIGN IN'}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </form>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-white/10" />
                  </div>
                  <div className="relative flex justify-center text-[10px] uppercase font-black">
                    <span className="bg-black px-3 text-white/40 tracking-widest">OR CONTINUE WITH</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button 
                    variant="outline"
                    className="w-full h-12 text-[10px] font-black uppercase tracking-widest rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-white flex items-center justify-center gap-3 transition-all cursor-pointer"
                    onClick={handleGoogleLogin}
                    disabled={isLoading}
                  >
                    <svg className="w-5 h-5 animate-pulse-slow" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    GOOGLE ACCOUNT
                  </Button>

                  <div className="flex items-center justify-center gap-2 pt-2">
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-tight">
                      {isSignUp ? 'Already have an account?' : 'Need a workspace?'}
                    </p>
                    <button 
                      type="button"
                      onClick={() => setIsSignUp(!isSignUp)}
                      className="text-xs font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700 underline underline-offset-4"
                    >
                      {isSignUp ? 'SIGN IN' : 'REGISTER'}
                    </button>
                  </div>
                </div>
                          
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
