'use client';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  PageHeader as PageHeaderComponent,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { SidebarCollapsible } from '@/components/ui/sidebar-collapsible';
import {
  Home,
  Settings,
  ClipboardCheck,
  Disc,
  Fuel,
  Truck,
  Users,
  CalendarDays,
  Zap,
  FlaskConical,
  FileArchive,
  Calculator,
  Gauge,
  FileText,
  AlertTriangle,
  Presentation,
} from 'lucide-react';
import Link from 'next/link';
import { UserNav } from '@/components/user-nav';
import { usePathname } from 'next/navigation';
import { type ReactNode } from 'react';
import { PageHeaderWave } from '@/components/ui/page-header-wave';
import { ClientOnly } from '@/components/client-only';
import { useSettings } from '@/firebase/settings-provider';
import { SelfDestruct } from '@/components/admin/self-destruct';

const PUBLIC_PATHS = ['/login', '/signup', '/checklist'];

export function LayoutClient({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const { integrabusLogoUrl } = useSettings();

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const isPublicPath = PUBLIC_PATHS.some(path => pathname.startsWith(path));

  if (isPublicPath) {
    return <>{children}</>;
  }

  return (
    <>
        <Sidebar className='hide-on-print'>
            <SidebarHeader>
                <div className="flex items-center justify-center p-4">
                    {/* 
                        REGLA: Blindaje de imagen contra error 404.
                        Si la URL no es válida, no intenta cargar la imagen.
                    */}
                    {integrabusLogoUrl && !integrabusLogoUrl.includes('/images/logo.png') ? (
                        <img src={integrabusLogoUrl} alt="Integrabus Logo" className="h-12 object-contain" />
                    ) : (
                        <div className="h-12 flex items-center justify-center">
                            <span className="font-black text-xl text-white tracking-tighter">MINA<span className="text-blue-400">BUS</span></span>
                        </div>
                    )}
                </div>
            </SidebarHeader>
            <SidebarContent>
            <SidebarMenu>
                <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/" prefetch={false} onClick={handleLinkClick}>
                    <Home />
                    Panel de control
                    </Link>
                </SidebarMenuButton>
                </SidebarMenuItem>

                <ClientOnly>
                  <SidebarCollapsible icon={Truck} title="Operaciones" handleLinkClick={handleLinkClick}>
                      <SidebarMenuItem className="pl-5">
                      <SidebarMenuButton asChild>
                          <Link href="/drivers" prefetch={false} onClick={handleLinkClick}>
                          <Users />
                          Conductores
                          </Link>
                      </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem className="pl-5">
                      <SidebarMenuButton asChild>
                          <Link href="/schedules" prefetch={false} onClick={handleLinkClick}>
                          <CalendarDays />
                          Programación
                          </Link>
                      </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem className="pl-5">
                      <SidebarMenuButton asChild>
                          <Link href="/approvals" prefetch={false} onClick={handleLinkClick}>
                          <ClipboardCheck />
                          Aprobación Checklist
                          </Link>
                      </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem className="pl-5">
                      <SidebarMenuButton asChild>
                          <Link href="/tires" prefetch={false} onClick={handleLinkClick}>
                          <Disc />
                          Neumáticos
                          </Link>
                      </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem className="pl-5">
                      <SidebarMenuButton asChild>
                          <Link href="/fuel" prefetch={false} onClick={handleLinkClick}>
                          <Fuel />
                          Combustible
                          </Link>
                      </SidebarMenuButton>
                      </SidebarMenuItem>
                       <SidebarMenuItem className="pl-5">
                      <SidebarMenuButton asChild>
                          <Link href="/charlas" prefetch={false} onClick={handleLinkClick}>
                          <Presentation />
                          Charlas
                          </Link>
                      </SidebarMenuButton>
                      </SidebarMenuItem>
                  </SidebarCollapsible>
                </ClientOnly>
                
                 <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                        <Link href="/novedades" prefetch={false} onClick={handleLinkClick}>
                        <AlertTriangle />
                        Novedades
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>

                 <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                        <Link href="/flash-reports" prefetch={false} onClick={handleLinkClick}>
                        <Zap />
                        Reporte Flash
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                
                 <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                        <Link href="/control-de-alcohol" prefetch={false} onClick={handleLinkClick}>
                        <FlaskConical />
                        Control de Alcohol
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>

                <ClientOnly>
                  <SidebarCollapsible icon={Calculator} title="Comercial" handleLinkClick={handleLinkClick}>
                    <SidebarMenuItem className="pl-5">
                      <SidebarMenuButton asChild>
                          <Link href="/cotizador" prefetch={false} onClick={handleLinkClick}>
                          <Calculator />
                          Cotizador
                          </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                     <SidebarMenuItem className="pl-5">
                      <SidebarMenuButton asChild>
                          <Link href="/historial-cotizaciones" prefetch={false} onClick={handleLinkClick}>
                          <FileText />
                          Historial
                          </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarCollapsible>
                </ClientOnly>

                <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                        <Link href="/archivo-maestro" prefetch={false} onClick={handleLinkClick}>
                        <FileArchive />
                        Archivo Maestro
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>

                 <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                        <Link href="/fleet" prefetch={false} onClick={handleLinkClick}>
                        <Truck />
                        Flota
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                
                 <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/minidash" prefetch={false} onClick={handleLinkClick}>
                      <Gauge />
                      Gestionar MiniDash
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                
                <ClientOnly>
                  <SidebarCollapsible icon={Settings} title="Administración" handleLinkClick={handleLinkClick}>
                      <SidebarMenuItem className="pl-5">
                      <SidebarMenuButton asChild>
                          <Link href="/users" prefetch={false} onClick={handleLinkClick}>
                          <Users />
                          Usuarios
                          </Link>
                      </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem className="pl-5">
                        <SidebarMenuButton asChild>
                            <Link href="/configuracion" prefetch={false} onClick={handleLinkClick}>
                            <Settings />
                            Configuración
                            </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem className="pl-5 mt-4">
                        <SelfDestruct />
                      </SidebarMenuItem>
                  </SidebarCollapsible>
                </ClientOnly>

            </SidebarMenu>
            </SidebarContent>
            <SidebarFooter>
                <div className='relative z-10 p-2 text-center text-xs text-sidebar-foreground/50 font-sans uppercase font-bold tracking-tighter'>
                    IntegraBus | MinaBus @2025
                </div>
            </SidebarFooter>
        </Sidebar>
        <SidebarInset className='hide-on-print'>
            <PageHeaderComponent className="relative h-24 bg-gradient-to-r from-blue-800 to-cyan-600 border-none">
            <div className="absolute inset-0 z-0">
                <PageHeaderWave />
            </div>
            <div className="relative z-10 w-full flex items-center justify-between px-4">
                <SidebarTrigger className="md:hidden text-white hover:text-white/80" />
                <div className="flex-1"></div>
                 <ClientOnly>
                    <UserNav />
                </ClientOnly>
            </div>
            </PageHeaderComponent>
            <div className="flex-grow">
              <main>{children}</main>
            </div>
            <footer className="w-full py-4 text-center text-xs text-muted-foreground font-sans uppercase font-black opacity-50">
                IntegraBus | Sistema de Control de Flota MinaBus
            </footer>
        </SidebarInset>
    </>
  );
}
