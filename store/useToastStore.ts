import { create } from 'zustand';

interface ToastState {
  visible: boolean;
  title: string;
  subtitle: string;
  image?: string;
  showToast: (title: string, subtitle: string, image?: string) => void;
  hideToast: () => void;
}

let timer: ReturnType<typeof setTimeout> | null = null;

export const useToastStore = create<ToastState>((set) => ({
  visible: false,
  title: '',
  subtitle: '',
  image: undefined,

  showToast: (title, subtitle, image) => {
    if (timer) clearTimeout(timer);
    set({ visible: true, title, subtitle, image });
    timer = setTimeout(() => {
      set({ visible: false });
    }, 2800);
  },

  hideToast: () => {
    if (timer) clearTimeout(timer);
    set({ visible: false });
  },
}));
