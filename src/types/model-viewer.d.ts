import type { DetailedHTMLProps, HTMLAttributes } from 'react';

export interface ModelViewerElement extends HTMLElement {
  src?: string;
  ar?: boolean;
  loaded?: boolean;
  canActivateAR?: boolean;
  activateAR?: () => Promise<void>;
  resetTurntableRotation?: () => void;
  cameraOrbit?: string;
  cameraTarget?: string;
  fieldOfView?: string;
  jumpCameraToGoal?: () => void;
}

export type ModelViewerAttributes = DetailedHTMLProps<
  HTMLAttributes<ModelViewerElement> & {
    src?: string;
    alt?: string;
    ar?: boolean | '';
    'ar-modes'?: string;
    'ar-scale'?: string;
    'camera-controls'?: boolean | '';
    'touch-action'?: string;
    'auto-rotate'?: boolean | '';
    'shadow-intensity'?: string | number;
    exposure?: string | number;
    'environment-image'?: string;
    'interaction-prompt'?: string;
    'camera-orbit'?: string;
    loading?: 'auto' | 'lazy' | 'eager';
  },
  ModelViewerElement
>;

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': ModelViewerAttributes;
    }
  }
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': ModelViewerAttributes;
    }
  }
}
