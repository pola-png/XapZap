
import { Button } from '@/components/ui/button';
import { Camera } from 'lucide-react';
import Image from 'next/image';

// Mock data for stories/statuses
const mockStatuses = [
  { id: 's1', userName: 'Alice W.', avatarUrl: 'https://placehold.co/100x100.png', imageUrl: 'https://placehold.co/300x500.png?text=Status+1', dataAiHint: 'nature scene', viewed: false },
  { id: 's2', userName: 'Bob B.', avatarUrl: 'https://placehold.co/100x100.png', imageUrl: 'https://placehold.co/300x500.png?text=Status+2', dataAiHint: 'city life', viewed: true },
  { id: 's3', userName: 'Charlie C.', avatarUrl: 'https://placehold.co/100x100.png', imageUrl: 'https://placehold.co/300x500.png?text=Status+3', dataAiHint: 'food photography', viewed: false },
];

export default function StatusPage() {
  return (
    <div className="container mx-auto max-w-md px-0 py-4">
      <header className="flex items-center justify-between p-4 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <h1 className="text-xl font-semibold">Status Updates</h1>
        <Button variant="ghost" size="icon">
          <Camera className="h-5 w-5" />
          <span className="sr-only">Add Status</span>
        </Button>
      </header>

      <div className="p-4 space-y-4">
        {/* Current User's Status (Add new) */}
        <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-accent transition-colors cursor-pointer">
          <div className="relative">
            <Image src="https://placehold.co/60x60.png" alt="Your avatar" width={60} height={60} className="rounded-full" data-ai-hint="profile avatar" />
            <div className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground rounded-full p-0.5 border-2 border-background">
              <Camera size={12} />
            </div>
          </div>
          <div>
            <p className="font-medium">My Status</p>
            <p className="text-sm text-muted-foreground">Tap to add status update</p>
          </div>
        </div>
        
        <h2 className="text-sm font-semibold text-muted-foreground px-1 pt-2">Recent updates</h2>
        {mockStatuses.map(status => (
          <div key={status.id} className={`flex items-center space-x-3 p-3 rounded-lg hover:bg-accent transition-colors cursor-pointer ${status.viewed ? 'opacity-70' : ''}`}>
            <div className={`relative p-0.5 rounded-full ${!status.viewed ? 'bg-gradient-to-tr from-yellow-400 via-red-500 to-pink-500' : 'bg-muted'}`}>
              <Image src={status.avatarUrl} alt={status.userName} width={60} height={60} className="rounded-full border-2 border-background" data-ai-hint="profile avatar" />
            </div>
            <div>
              <p className="font-medium">{status.userName}</p>
              <p className="text-sm text-muted-foreground">{status.viewed ? 'Viewed' : 'Tap to view'}</p>
            </div>
          </div>
        ))}
        
        {mockStatuses.length === 0 && (
           <div className="text-center py-10">
             <p className="text-muted-foreground">No status updates yet.</p>
           </div>
        )}
      </div>
    </div>
  );
}
