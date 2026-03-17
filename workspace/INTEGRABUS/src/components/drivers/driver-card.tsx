'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Driver } from '@/lib/types';
import Link from 'next/link';
import { PLACEHOLDER_DRIVER_IMAGE } from '@/lib/constants';
import { Button } from '../ui/button';

const statusColorClasses: Record<Driver['status'], string> = {
  Disponible:
    'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700',
  'En Ruta':
    'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700',
  'Enfermo con licencia médica':
    'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-700',
  'En proceso de exámenes para aprobación':
    'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/50 dark:text-orange-300 dark:border-orange-700',
  'En proceso de acreditación':
    'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/50 dark:text-purple-300 dark:border-purple-700',
};

export function DriverCard({ driver }: { driver: Driver }) {
    const imageUrl = driver.photoUrl || PLACEHOLDER_DRIVER_IMAGE;

    return (
        <Card className="transition-shadow hover:shadow-lg flex flex-col h-full text-center">
            <CardHeader className="flex flex-col items-center pt-6">
                <img
                    src={imageUrl}
                    alt={driver.fullName}
                    className='h-24 w-24 rounded-full object-cover border-4 border-white dark:border-gray-800 shadow-lg'
                    onError={(e) => { e.currentTarget.src = PLACEHOLDER_DRIVER_IMAGE; }}
                />
            </CardHeader>
            <CardContent className="flex-grow flex flex-col items-center justify-center space-y-1.5 px-4">
                <CardTitle className="text-lg leading-tight">{driver.fullName}</CardTitle>
                <CardDescription>RUT: {driver.rut}</CardDescription>
                <Badge variant="outline" className={`mt-2 ${statusColorClasses[driver.status]}`}>
                    {driver.status}
                </Badge>
            </CardContent>
            <CardFooter className="p-4 border-t">
                <Button asChild className="w-full">
                    <Link href={`/drivers/${driver.id}`}>
                        Gestionar Expediente
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    )
}
