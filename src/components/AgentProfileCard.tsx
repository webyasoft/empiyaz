import { User, Phone, Mail, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface AgentProfileCardProps {
  agent: {
    id: string;
    name: string;
    email: string;
    phoneNumber: string;
    companyName: string;
    avatar: string;
  };
  compact?: boolean;
}

const AgentProfileCard = ({ agent, compact = false }: AgentProfileCardProps) => {
  const navigate = useNavigate();

  const handleContact = () => {
    // İlan sahibi ile mesajlaşma sayfasına yönlendir
    navigate(`/messages?contact=${agent.id}`);
  };

  if (compact) {
    return (
      <div className="flex items-center space-x-3 p-3 bg-white/80 backdrop-blur-sm rounded-lg border border-neutral-100/50">
        <img
          src={agent.avatar}
          alt={agent.name}
          className="w-10 h-10 rounded-full object-cover"
        />
        <div>
          <h4 className="font-medium text-sm">{agent.name}</h4>
          <p className="text-xs text-gray-600">{agent.companyName}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-lg border border-neutral-100/50 p-4 space-y-4">
      <div className="flex items-center space-x-4">
        <img
          src={agent.avatar}
          alt={agent.name}
          className="w-16 h-16 rounded-full object-cover"
        />
        <div>
          <h3 className="font-semibold text-lg">{agent.name}</h3>
          <p className="text-primary-600">{agent.companyName}</p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center space-x-2 text-gray-600">
          <Phone className="w-4 h-4" />
          <a href={`tel:${agent.phoneNumber}`} className="hover:text-primary-600">
            {agent.phoneNumber}
          </a>
        </div>

        <div className="flex items-center space-x-2 text-gray-600">
          <Mail className="w-4 h-4" />
          <a href={`mailto:${agent.email}`} className="hover:text-primary-600">
            {agent.email}
          </a>
        </div>
      </div>

      <button onClick={handleContact} className="w-full btn-primary">
        {agent.name} ile İletişime Geç
      </button>
    </div>
  );
};

export default AgentProfileCard;