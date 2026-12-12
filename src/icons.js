// Pacote enxuto do Lucide: só os ícones usados no site (≈10 KB em vez de 500 KB).
// Para adicionar um ícone: importe aqui, inclua no objeto `icons` e rode `npm run build:icons`.
import {
  createIcons, ArrowLeft, ArrowRight, ArrowUpRight, Check, FileText, Gem, Handshake, HeartHandshake,
  Mail, MapPin, Menu, MessageCircle, Play, QrCode, Quote, Repeat, Share2, Sparkles, Target,
  Telescope, TrendingUp, Users, Video, X,
} from 'lucide';

const icons = {
  ArrowLeft, ArrowRight, ArrowUpRight, Check, FileText, Gem, Handshake, HeartHandshake,
  Mail, MapPin, Menu, MessageCircle, Play, QrCode, Quote, Repeat, Share2, Sparkles, Target,
  Telescope, TrendingUp, Users, Video, X,
};

window.VertikaIcons = { render: (root) => createIcons({ icons, root: root || document, attrs: { 'stroke-width': 1.75 } }) };
