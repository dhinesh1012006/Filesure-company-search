import {useEffect,useState} from 'react';
export default function useDebounce(value,ms=150){
  const [v,set]=useState(value);
  useEffect(()=>{const t=setTimeout(()=>set(value),ms);return()=>clearTimeout(t)},[value,ms]);
  return v;
}
