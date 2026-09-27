'use client';

import { useEffect, useState } from 'react';
import { api } from '~/lib/api';
import { transformComic } from '~/lib/utils';
import type { Comic } from '~/types/comics';
import type { LabDirection, LabDirectionMeta } from './lab-data';
import DesignLabShowcase from './showcase';

interface Props {
  direction: LabDirection;
  meta: LabDirectionMeta;
}

export default function DesignLabDirection({ direction, meta }: Props) {
  const [comics, setComics] = useState<Comic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    api
      .getComics({ status: 'published', limit: '8', sort: '-createdAt' })
      .then((response) => {
        if (cancelled) return;
        if (response.success && Array.isArray(response.data)) {
          setComics(response.data.map(transformComic));
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [direction]);

  return <DesignLabShowcase meta={meta} comics={comics} loading={loading} />;
}
