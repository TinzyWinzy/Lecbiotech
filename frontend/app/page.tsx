'use client';

import { useQuery } from '@tanstack/react-query';
import { productApi } from '@/lib/api';
import { getImageUrl } from '@/lib/utils';
import { Product } from '@/types';
import Navbar from '@/components/layout/Navbar';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export default function Home() {
  const searchParams = useSearchParams();
  const q = searchParams?.get('q') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['products', q],
    queryFn: () => productApi.getProducts(q ? { q } : undefined),
  });

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
            Science Powered Beauty
          </h1>
          <p className="mt-4 text-xl text-gray-500">
            Premium biotech solutions for your daily routine.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 animate-pulse rounded-2xl bg-gray-200" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {data?.data?.map((product: Product) => (
              <div key={product._id} className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-sm transition-all hover:shadow-xl">
                <Link href={`/product/${product._id}`}>
                  <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
                    <div className="flex h-full items-center justify-center text-gray-400">
                      {product.photo && product.photo !== 'no-photo.jpg' ? (
                        <Image
                          src={getImageUrl(product.photo) || ''}
                          alt={product.name}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                      ) : (
                        "No Image"
                      )}
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-sm font-medium text-gray-900">{product.name}</h3>
                    <p className="mt-1 text-xs text-gray-500 line-clamp-2">{product.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-lg font-bold text-black">${product.price}</span>
                      <div className="rounded-full bg-black px-4 py-2 text-xs font-semibold text-white transition-transform active:scale-95 group-hover:bg-gray-800">
                        View
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
