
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
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';


const loginSchema = z.object({
  email: z.string().email({ message: 'Endereço de e-mail inválido' }),
  password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres' }),
});

type LoginFormInputs = z.infer<typeof loginSchema>;


export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { t } = useLanguage();
  const [isClient, setIsClient] = useState(false);
  const { login, currentUser, loading: authLoading } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    setIsClient(true);
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
      setValue('email', rememberedEmail);
      setRememberMe(true);
    }
  }, [setValue]);

  // O AuthGuard agora cuida do redirecionamento
  useEffect(() => {
    if (!authLoading && currentUser) {
      const destination = currentUser.role === 'admin' ? '/admin' : '/dashboard';
      router.push(destination);
    }
  }, [currentUser, authLoading, router]);

  const onSubmit: SubmitHandler<LoginFormInputs> = async (data) => {
    setLoading(true);
    try {
      const loggedInUser = await login(data.email, data.password);

      if (loggedInUser) {
         if (rememberMe) {
            localStorage.setItem('rememberedEmail', data.email);
          } else {
            localStorage.removeItem('rememberedEmail');
          }
        
        toast({
          title: t('loginSuccessTitle'),
          description: t('loginSuccessDescription'),
        });
        
        // Redirecionamento explícito após o sucesso
        const destination = loggedInUser.role === 'admin' ? '/admin' : '/dashboard';
        router.push(destination);
      } 
    } catch (error: any) {
      console.error('Login page error:', error);
      toast({
        title: t('loginFailedTitle'),
        description: error.message || t('genericErrorDescription'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };


  if (!isClient) {
    return (
      <Card className="w-full">
        <CardHeader>
          <Skeleton className="h-7 w-20 mb-2" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-5 w-12" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-12" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-10 w-full" />
        </CardContent>
        <CardFooter className="flex flex-col items-center space-y-2">
          <Skeleton className="h-5 w-56" />
        </CardFooter>
      </Card>
    );
  }

  // AuthGuard já mostra um loader, mas podemos manter um aqui para o estado de 'loading' do form
  if (authLoading) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[300px] p-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
        </div>
      )
  }

  return (
    <>
      <Card className="w-full bg-card/80 backdrop-blur-sm border-white/20">
        <CardHeader>
          <CardTitle className="text-2xl font-serif">{t('loginTitle')}</CardTitle>
          <CardDescription>{t('loginDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('emailLabel')}</Label>
              <Input id="email" type="email" {...register('email')} placeholder="email@exemplo.com" />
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
              />
              <Label htmlFor="remember-me">
                {t('rememberMeLabel')}
              </Label>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={loading}
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {t('loginButton')}
            </Button>
          </form>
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
      <Image src="/img/mulher fumaça.gif" alt="Mystic Smoke Woman GIF" width={420} height={420} unoptimized className="mx-auto mt-8" />
    </>
  );
}
