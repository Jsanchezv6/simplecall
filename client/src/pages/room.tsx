import { useEffect, useRef, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Copy,
  Check,
  Loader2,
} from "lucide-react";

type ConnectionStatus = "connecting" | "connected" | "disconnected" | "failed";

export default function RoomPage() {
  const [, params] = useRoute("/room/:roomId");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const roomId = params?.roomId || "";
  
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("connecting");
  const [remoteConnected, setRemoteConnected] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const userIdRef = useRef<string>(Math.random().toString(36).substring(2, 15));

  useEffect(() => {
    if (!roomId) {
      setLocation("/");
      return;
    }

    initializeCall();

    return () => {
      cleanup();
    };
  }, [roomId]);

  const initializeCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      connectWebSocket();
      setConnectionStatus("connected");
    } catch (error) {
      console.error("Error accessing media devices:", error);
      toast({
        title: "Error de acceso",
        description: "No se pudo acceder a la cámara o micrófono",
        variant: "destructive",
      });
      setConnectionStatus("failed");
    }
  };

  const connectWebSocket = () => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    console.log("🔌 Connecting to WebSocket:", wsUrl);
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("✅ WebSocket connected");
      const joinMessage = {
        type: "join-room",
        roomId,
        userId: userIdRef.current,
      };
      console.log("📤 Sending join-room:", joinMessage);
      ws.send(JSON.stringify(joinMessage));
    };

    ws.onmessage = async (event) => {
      const message = JSON.parse(event.data);
      console.log("📥 Received message:", message);
      await handleSignalingMessage(message);
    };

    ws.onerror = (error) => {
      console.error("❌ WebSocket error:", error);
      setConnectionStatus("failed");
    };

    ws.onclose = () => {
      console.log("🔌 WebSocket closed");
      setConnectionStatus("disconnected");
    };
  };

  const handleSignalingMessage = async (message: any) => {
    console.log("🎯 Handling signaling message type:", message.type);
    switch (message.type) {
      case "user-joined":
        console.log("👤 User joined:", message.userId, "My ID:", userIdRef.current);
        if (message.userId !== userIdRef.current) {
          console.log("🤝 Creating offer for new user");
          await createOffer();
        }
        break;

      case "offer":
        console.log("📨 Received offer from:", message.userId);
        if (message.userId !== userIdRef.current) {
          await handleOffer(message.offer);
        }
        break;

      case "answer":
        console.log("📨 Received answer from:", message.userId);
        if (message.userId !== userIdRef.current) {
          await handleAnswer(message.answer);
        }
        break;

      case "ice-candidate":
        console.log("🧊 Received ICE candidate from:", message.userId);
        if (message.userId !== userIdRef.current && message.candidate) {
          await handleIceCandidate(message.candidate);
        }
        break;

      case "user-left":
        console.log("👋 User left:", message.userId);
        setRemoteConnected(false);
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = null;
        }
        break;
    }
  };

  const createPeerConnection = () => {
    console.log("🔗 Creating new peer connection");
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
      ],
    });

    if (localStreamRef.current) {
      console.log("📹 Adding local tracks to peer connection");
      localStreamRef.current.getTracks().forEach((track) => {
        console.log("➕ Adding track:", track.kind, track.enabled);
        pc.addTrack(track, localStreamRef.current!);
      });
    }

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        console.log("🧊 Generated ICE candidate:", event.candidate.candidate);
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({
            type: "ice-candidate",
            roomId,
            userId: userIdRef.current,
            candidate: event.candidate,
          }));
        }
      } else {
        console.log("🧊 ICE gathering complete");
      }
    };

    pc.ontrack = (event) => {
      console.log("📹 Received remote track:", event.track.kind, event.streams.length);
      if (remoteVideoRef.current && event.streams[0]) {
        console.log("✅ Setting remote video stream");
        remoteVideoRef.current.srcObject = event.streams[0];
        setRemoteConnected(true);
      }
    };

    pc.onconnectionstatechange = () => {
      console.log("🔗 Connection state changed:", pc.connectionState);
      if (pc.connectionState === "connected") {
        console.log("✅ Peer connection established!");
        setRemoteConnected(true);
      } else if (pc.connectionState === "disconnected" || pc.connectionState === "failed") {
        console.log("❌ Peer connection failed or disconnected");
        setRemoteConnected(false);
      }
    };

    peerConnectionRef.current = pc;
    return pc;
  };

  const createOffer = async () => {
    console.log("📤 Creating offer...");
    if (!peerConnectionRef.current) {
      createPeerConnection();
    }
    
    const pc = peerConnectionRef.current!;
    const offer = await pc.createOffer();
    console.log("📝 Offer created, setting local description");
    await pc.setLocalDescription(offer);

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      console.log("📤 Sending offer via WebSocket");
      wsRef.current.send(JSON.stringify({
        type: "offer",
        roomId,
        userId: userIdRef.current,
        offer,
      }));
    }
  };

  const handleOffer = async (offer: RTCSessionDescriptionInit) => {
    console.log("📥 Handling received offer");
    if (!peerConnectionRef.current) {
      createPeerConnection();
    }
    
    const pc = peerConnectionRef.current!;
    console.log("📝 Setting remote description from offer");
    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    console.log("📤 Creating answer");
    const answer = await pc.createAnswer();
    console.log("📝 Setting local description from answer");
    await pc.setLocalDescription(answer);

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      console.log("📤 Sending answer via WebSocket");
      wsRef.current.send(JSON.stringify({
        type: "answer",
        roomId,
        userId: userIdRef.current,
        answer,
      }));
    }
  };

  const handleAnswer = async (answer: RTCSessionDescriptionInit) => {
    if (peerConnectionRef.current) {
      try {
        await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer));
      } catch (error) {
        console.error("Error setting remote description:", error);
      }
    }
  };

  const handleIceCandidate = async (candidate: RTCIceCandidateInit) => {
    if (peerConnectionRef.current) {
      try {
        await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.error("Error adding ICE candidate:", error);
      }
    }
  };

  const toggleAudio = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const leaveCall = () => {
    cleanup();
    setLocation("/");
  };

  const cleanup = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }
    if (wsRef.current) {
      wsRef.current.close();
    }
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    toast({
      title: "Código copiado",
      description: "Comparte este código para que otros se unan",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusText = () => {
    if (connectionStatus === "connecting") return "Conectando...";
    if (connectionStatus === "failed") return "Error de conexión";
    if (remoteConnected) return "Conectado";
    return "Esperando participante";
  };

  const getStatusColor = () => {
    if (connectionStatus === "failed") return "bg-destructive";
    if (remoteConnected) return "bg-green-500";
    if (connectionStatus === "connecting") return "bg-yellow-500";
    return "bg-muted";
  };

  return (
    <div className="h-screen w-full bg-background flex flex-col">
      {/* Header with room code and status */}
      <header className="flex items-center justify-between p-4 border-b bg-card/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={copyRoomCode}
            className="font-mono text-lg tracking-wider"
            data-testid="button-copy-room-code"
          >
            {roomId}
            {copied ? (
              <Check className="ml-2 h-4 w-4 text-green-500" />
            ) : (
              <Copy className="ml-2 h-4 w-4" />
            )}
          </Button>
        </div>
        
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${getStatusColor()}`} data-testid="status-indicator" />
          <span className="text-sm text-muted-foreground" data-testid="text-status">
            {getStatusText()}
          </span>
        </div>
      </header>

      {/* Video area */}
      <div className="flex-1 relative bg-black/95">
        {/* Remote video (always rendered) */}
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="w-full h-full object-contain"
          data-testid="video-remote"
        />
        
        {/* Waiting state overlay */}
        {!remoteConnected && (
          <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-black/95">
            <Card className="p-8 bg-card/80 backdrop-blur-sm">
              <div className="text-center space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                <div>
                  <p className="text-lg font-medium">Esperando participante</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Comparte el código de sala para que alguien se una
                  </p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Local video (picture-in-picture) */}
        <div className="absolute bottom-24 right-6 w-48 aspect-video rounded-lg overflow-hidden shadow-xl border-2 border-background">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover mirror"
            data-testid="video-local"
          />
          {!isVideoEnabled && (
            <div className="absolute inset-0 bg-muted flex items-center justify-center">
              <VideoOff className="h-8 w-8 text-muted-foreground" />
            </div>
          )}
        </div>
      </div>

      {/* Control bar */}
      <div className="fixed bottom-0 left-0 right-0 h-20 bg-card/80 backdrop-blur-sm border-t">
        <div className="max-w-2xl mx-auto h-full flex items-center justify-center gap-4 px-4">
          <Button
            size="icon"
            variant={isAudioEnabled ? "secondary" : "destructive"}
            className="h-12 w-12 rounded-full"
            onClick={toggleAudio}
            data-testid="button-toggle-audio"
          >
            {isAudioEnabled ? (
              <Mic className="h-5 w-5" />
            ) : (
              <MicOff className="h-5 w-5" />
            )}
          </Button>

          <Button
            size="icon"
            variant={isVideoEnabled ? "secondary" : "destructive"}
            className="h-12 w-12 rounded-full"
            onClick={toggleVideo}
            data-testid="button-toggle-video"
          >
            {isVideoEnabled ? (
              <Video className="h-5 w-5" />
            ) : (
              <VideoOff className="h-5 w-5" />
            )}
          </Button>

          <Button
            size="icon"
            variant="destructive"
            className="h-12 w-12 rounded-full"
            onClick={leaveCall}
            data-testid="button-leave-call"
          >
            <PhoneOff className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
