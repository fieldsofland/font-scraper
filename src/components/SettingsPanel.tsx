import { Button } from './ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'; // I need to create dialog.tsx first!
import { Settings } from 'lucide-react';
import { Label } from './ui/label';
import { Input } from './ui/input';
// import { Switch } from './ui/switch'; // Skipped switch for now

import { useFontStore } from '../stores/fontStore';
// ... imports

export function SettingsPanel() {
    const { downloadPath, setDownloadPath } = useFontStore();

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Settings className="h-5 w-5" />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Settings</DialogTitle>
                    <DialogDescription>
                        Configure download preferences.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="output-dir" className="text-right">
                            Output Dir
                        </Label>
                        <div className="col-span-3 flex items-center gap-2">
                            <Input id="output-dir" value={downloadPath} disabled className="flex-1" />
                            <Button variant="outline" size="sm" onClick={async () => {
                                // @ts-ignore
                                const path = await window.electronAPI.selectOutputDirectory();
                                if (path) setDownloadPath(path);
                            }}>Browse</Button>
                        </div>
                    </div>
                    {/* Add more settings here */}
                </div>
            </DialogContent>
        </Dialog>
    );
}
