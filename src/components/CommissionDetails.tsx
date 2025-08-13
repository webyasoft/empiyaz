import { CommissionType } from '../contexts/PropertyContext';
import { Percent, Users, AlertCircle } from 'lucide-react';

const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

interface CommissionDetailsProps {
  commissionType: CommissionType;
  saleType: 'NORMAL' | 'TAKAS' | 'PAYLI' | 'ACIK_ARTIRMA';
  fee?: number;
}

const CommissionDetails = ({ commissionType, saleType, fee }: CommissionDetailsProps) => {
  // Only show commission details for NORMAL and TAKAS sale types
  if (saleType !== 'NORMAL' && saleType !== 'TAKAS') {
    return null;
  }

  const getCommissionLabel = (type: CommissionType) => {
    const commissionTypes = {
      '10': '%10',
      '20': '%20',
      '30': '%30',
      '40': '%40',
      '50': '%50',
      '60': '%60',
      '70': '%70',
      '80': '%80',
      '90': '%90',
      '100': '%100',
      'NO_COMMISSION': 'Komisyon verilmeyecek',
      'BUYER_ONLY': 'Sadece alıcı komisyonu verilecek',
      'SELLER_ONLY': 'Sadece Satıcı Komisyon',
      'EQUAL_SPLIT': 'Komisyonlar Eşit Pay Edilecek',
      'COMMISSION_FREE': 'Komisyonsuz',
      'OFFICE_PROPERTY_5': 'Mülk Ofisimize ait satıştan kar %5 kar verilecektir',
      'OFFICE_PROPERTY_10': 'Mülk Ofisimize ait satıştan kar %10 kar verilecektir',
      'OFFICE_PROPERTY_15': 'Mülk Ofisimize ait satıştan kar %15 kar verilecektir',
      'OFFICE_PROPERTY_20': 'Mülk Ofisimize ait satıştan kar %20 kar verilecektir',
      'OFFICE_PROPERTY_25': 'Mülk Ofisimize ait satıştan kar %25 kar verilecektir',
      'OFFICE_PROPERTY_30': 'Mülk Ofisimize ait satıştan kar %30 kar verilecektir',
      'OFFICE_PROPERTY_35': 'Mülk Ofisimize ait satıştan kar %35 kar verilecektir',
    };
    return commissionTypes[type] || type;
  };

  const getCommissionColor = (type: CommissionType) => {
    if (type === 'COMMISSION_FREE' || type === 'NO_COMMISSION') {
      return 'bg-red-50 text-red-700 border-red-100';
    }
    if (type === 'EQUAL_SPLIT') {
      return 'bg-green-50 text-green-700 border-green-100';
    }
    if (type.startsWith('OFFICE_PROPERTY')) {
      return 'bg-purple-50 text-purple-700 border-purple-100';
    }
    return 'bg-blue-50 text-blue-700 border-blue-100';
  };

  const getCommissionIcon = (type: CommissionType) => {
    if (type === 'COMMISSION_FREE' || type === 'NO_COMMISSION') {
      return <AlertCircle className="w-5 h-5" />;
    }
    if (type === 'EQUAL_SPLIT') {
      return <Users className="w-5 h-5" />;
    }
    return <Percent className="w-5 h-5" />;
  };

  return (
    <div className={`border rounded-lg p-4 ${getCommissionColor(commissionType)}`}>
      <div className="flex items-center space-x-2">
        {getCommissionIcon(commissionType)}
        <span className="font-medium">{getCommissionLabel(commissionType)}</span>
      </div>
      
      {commissionType !== 'COMMISSION_FREE' && commissionType !== 'NO_COMMISSION' && (
        <p className="mt-2 text-sm opacity-80">
          Bu ilan için belirlenen komisyon modeli: {getCommissionLabel(commissionType)}
        </p>
      )}
      
      {fee && fee > 0 && (
        <div className="mt-3 pt-3 border-t border-current/20">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Komisyon Ücreti:</span>
            <span className="text-lg font-bold">{formatPrice(fee)}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommissionDetails;