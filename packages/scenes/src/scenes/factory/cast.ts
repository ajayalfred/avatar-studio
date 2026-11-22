import type { AvatarDefinition } from '@omnitar/react';
import { otto } from '@omnitar/react/avatars/otto';
import { pip } from '@omnitar/react/avatars/pip';
import { dewey } from '@omnitar/react/avatars/dewey';
import { bean } from '@omnitar/react/avatars/bean';
import { squircle } from '@omnitar/react/avatars/squircle';
import { brio } from '@omnitar/react/avatars/brio';

/** Six different silhouettes and original colours, shared by the intake and output clocks. */
export const FACTORY_CAST: readonly AvatarDefinition[] = [otto, pip, dewey, bean, squircle, brio];
