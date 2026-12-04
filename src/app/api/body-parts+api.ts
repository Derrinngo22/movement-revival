import { listBodyParts } from '@/server/db';

export function GET() {
  return Response.json(listBodyParts());
}
