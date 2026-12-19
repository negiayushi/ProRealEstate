import { useEffect, useState } from 'react';
import api from './api';

// Loads several listings by id, in the order given. Used by Compare and Recently viewed.
export default function useBatch(ids) {
  const key = ids.join(',');
  const [state, setState] = useState({ listings: [], loading: Boolean(key) });

  useEffect(() => {
    if (!key) {
      setState({ listings: [], loading: false });
      return undefined;
    }
    let cancelled = false;
    setState((s) => ({ ...s, loading: true }));
    api
      .get('/listings/batch', { params: { ids: key } })
      .then((res) => !cancelled && setState({ listings: res.data.listings, loading: false }))
      .catch(() => !cancelled && setState({ listings: [], loading: false }));
    return () => {
      cancelled = true;
    };
  }, [key]);

  return state;
}
