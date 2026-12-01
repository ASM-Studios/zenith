import { DefaultArtifactClient } from '@actions/artifact';
import { uploadScreenshots } from './upload.mjs';

export const uploadAll = (dir, run) => uploadScreenshots(new DefaultArtifactClient(), dir, run);
