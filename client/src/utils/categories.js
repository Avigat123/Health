import {
  FileText, Droplet, Scan, Activity, Syringe,
  AlertCircle, Award, Heart, Receipt, File
} from 'lucide-react';

export const CATEGORY_STYLES = {
  'Prescription': {
    pillClass: 'bg-tertiary-95 text-tertiary-20',
    dotClass: 'bg-tertiary',
    icon: FileText,
  },
  'Blood Test': {
    pillClass: 'bg-primary-95 text-primary-20',
    dotClass: 'bg-primary',
    icon: Droplet,
  },
  'X-Ray': {
    pillClass: 'bg-cyan-accent-container text-on-cyan-accent-container',
    dotClass: 'bg-cyan-accent',
    icon: Scan,
  },
  'MRI/CT Scan': {
    pillClass: 'bg-ai-indigo-container text-on-ai-indigo-container',
    dotClass: 'bg-ai-indigo',
    icon: Activity,
  },
  'Vaccination': {
    pillClass: 'bg-tertiary-95 text-tertiary-20',
    dotClass: 'bg-tertiary',
    icon: Syringe,
  },
  'Allergy Record': {
    pillClass: 'bg-error-container text-on-error-container',
    dotClass: 'bg-error',
    icon: AlertCircle,
  },
  'Medical Certificate': {
    pillClass: 'bg-primary-95 text-primary-20',
    dotClass: 'bg-primary',
    icon: Award,
  },
  'ECG': {
    pillClass: 'bg-primary-95 text-primary-20',
    dotClass: 'bg-primary',
    icon: Heart,
  },
  'Invoice': {
    pillClass: 'bg-surface-container text-on-surface-variant',
    dotClass: 'bg-outline',
    icon: Receipt,
  },
  'Other': {
    pillClass: 'bg-surface-container text-on-surface-variant',
    dotClass: 'bg-outline',
    icon: File,
  },
};
