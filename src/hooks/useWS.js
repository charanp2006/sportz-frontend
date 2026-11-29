import { useContext } from 'react';
import { WSContext } from '../context/ws-context.js';

export function useWS() {
  const ctx = useContext(WSContext);
  if (!ctx) throw new Error('useWS must be used within WSProvider');
  return ctx;
}
