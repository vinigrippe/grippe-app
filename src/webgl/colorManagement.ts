import { ColorManagement } from 'three'

// Flat ink drawings: palette hex values and textures pass through untouched.
// Imported first so it runs before any module creates a Color.
ColorManagement.enabled = false
