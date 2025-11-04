import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Video, LogIn, Plus } from "lucide-react";

export default function HomePage() {
  const [, setLocation] = useLocation();
  const [roomCode, setRoomCode] = useState("");

  const createRoom = () => {
    const newRoomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    setLocation(`/room/${newRoomId}`);
  };

  const joinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCode.trim()) {
      setLocation(`/room/${roomCode.trim().toUpperCase()}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Video className="h-8 w-8 text-primary" />
            </div>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight" data-testid="text-app-title">
            VideoCall
          </h1>
          <p className="text-muted-foreground" data-testid="text-app-description">
            Videollamadas simples y seguras
          </p>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="space-y-1">
              <CardTitle className="text-xl">Crear nueva sala</CardTitle>
              <CardDescription>
                Inicia una videollamada instantánea
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={createRoom}
                className="w-full"
                size="lg"
                data-testid="button-create-room"
              >
                <Plus className="mr-2 h-5 w-5" />
                Crear sala
              </Button>
            </CardContent>
          </Card>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                o
              </span>
            </div>
          </div>

          <Card>
            <CardHeader className="space-y-1">
              <CardTitle className="text-xl">Unirse a una sala</CardTitle>
              <CardDescription>
                Ingresa el código de sala
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={joinRoom} className="space-y-3">
                <Input
                  type="text"
                  placeholder="Código de sala"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  className="text-center text-lg font-mono tracking-wider uppercase"
                  maxLength={6}
                  data-testid="input-room-code"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  className="w-full"
                  size="lg"
                  disabled={roomCode.length < 4}
                  data-testid="button-join-room"
                >
                  <LogIn className="mr-2 h-5 w-5" />
                  Unirse
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Las videollamadas son peer-to-peer y privadas
        </p>
      </div>
    </div>
  );
}
