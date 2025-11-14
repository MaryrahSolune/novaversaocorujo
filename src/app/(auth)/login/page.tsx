// src/app/(auth)/login/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';

const loginSchema = z.object({
  email: z.string().email({ message: 'Endereço de e-mail inválido' }),
  password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres' }),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path>
      <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path>
      <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path>
      <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C43.021,36.251,44,30.561,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
    </svg>
);


export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { t } = useLanguage();
  const { login, loginWithGoogle } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
      setValue('email', rememberedEmail);
      setRememberMe(true);
    }
  }, [setValue]);

  const onSubmit: SubmitHandler<LoginFormInputs> = async (data) => {
    setLoading(true);
    try {
      await login(data.email, data.password);

      if (rememberMe) {
        localStorage.setItem('rememberedEmail', data.email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }
      
      toast({
        title: t('loginSuccessTitle'),
        description: t('loginSuccessDescription'),
      });
      // O redirecionamento agora é tratado dentro da função `login` no AuthContext
      
    } catch (error: any) {
      console.error('Login page error:', error);
      toast({
        title: t('loginFailedTitle'),
        description: error.message || t('genericErrorDescription'),
        variant: 'destructive',
      });
       setLoading(false); 
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
        await loginWithGoogle();
        toast({
            title: t('loginSuccessTitle'),
            description: t('loginSuccessDescription'),
        });
    } catch (error: any) {
        console.error('Google login page error:', error);
        toast({
            title: t('loginFailedTitle'),
            description: error.message || t('genericErrorDescription'),
            variant: 'destructive',
        });
    } finally {
        setGoogleLoading(false);
    }
  };

  return (
    <>
      <Card className="w-full bg-card/80 backdrop-blur-sm border-white/20">
        <CardHeader>
          <CardTitle className="text-2xl font-serif">{t('loginTitle')}</CardTitle>
          <CardDescription>{t('loginDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
             <Button 
                variant="outline" 
                className="w-full" 
                onClick={handleGoogleLogin} 
                disabled={loading || googleLoading}
             >
                {googleLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <GoogleIcon />}
                Entrar com o Google
             </Button>

             <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                        {t('orSeparator')}
                    </span>
                </div>
             </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                <Label htmlFor="email">{t('emailLabel')}</Label>
                <Input id="email" type="email" {...register('email')} placeholder="email@exemplo.com" disabled={loading || googleLoading} />
                {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                </div>
                <div className="space-y-2">
                <Label htmlFor="password">{t('passwordLabel')}</Label>
                <div className="relative">
                    <Input 
                    id="password" 
                    type={showPassword ? 'text' : 'password'} 
                    {...register('password')} 
                    placeholder="••••••••" 
                    className="pr-10"
                    disabled={loading || googleLoading}
                    />
                    <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    >
                    {showPassword ? <EyeOff className="h-5 w-5"/> : <Eye className="h-5 w-5"/>}
                    </button>
                </div>
                {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
                </div>
                
                <div className="flex items-center space-x-2">
                <Checkbox
                    id="remember-me"
                    checked={rememberMe}
                    onCheckedChange={(checkedState) => {
                    setRememberMe(checkedState === true);
                    }}
                    disabled={loading || googleLoading}
                />
                <Label htmlFor="remember-me" className="cursor-pointer">
                    {t('rememberMeLabel')}
                </Label>
                </div>

                <Button 
                type="submit" 
                className="w-full" 
                disabled={loading || googleLoading}
                >
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {t('loginButton')}
                </Button>
            </form>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col items-center space-y-2">
          <p className="text-sm text-muted-foreground">
            {t('dontHaveAccount')}{' '}
            <Link 
              href="/signup" 
              className={cn(buttonVariants({ variant: 'link' }), "p-0 h-auto text-sm")}
            >
              {t('signUpLink')}
            </Link>
          </p>
        </CardFooter>
      </Card>
      <Image src="/img/mulher fumaça.gif" alt="Mystic Smoke Woman GIF" width={420} height={420} unoptimized className="mx-auto mt-8" data-ai-hint="mystical woman smoke"/>
    </>
  );
}
