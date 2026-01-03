'use client';

interface TokenPreviewProps {
  formData: {
    name: string;
    symbol: string;
    currency: string;
    quoteToken: string;
    admin: string;
  };
  predictedAddress: string;
}

export default function TokenPreview({ formData, predictedAddress }: TokenPreviewProps) {
  if (!formData.name && !formData.symbol) {
    return null;
  }

  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Token Preview</h3>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Name:</span>
          <span className="font-medium">{formData.name || '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Symbol:</span>
          <span className="font-medium">{formData.symbol || '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Currency:</span>
          <span className="font-medium">{formData.currency || '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Quote Token:</span>
          <span className="font-medium font-mono text-xs">
            {formData.quoteToken === '0x0' || formData.quoteToken === '' ? 'None' : formData.quoteToken.slice(0, 10) + '...'}
          </span>
        </div>
        {predictedAddress && (
          <div className="flex justify-between">
            <span className="text-gray-600">Address:</span>
            <span className="font-medium font-mono text-xs">{predictedAddress}</span>
          </div>
        )}
      </div>
    </div>
  );
}
