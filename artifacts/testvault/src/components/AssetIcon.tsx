import React from "react";

interface AssetIconProps {
  symbol: string;
  colorHex: string;
  size?: number;
  className?: string;
}

export function AssetIcon({ symbol, colorHex, size = 36, className = "" }: AssetIconProps) {
  // Use a short text abbreviation
  let text = symbol;
  if (symbol === "BTC") text = "₿";
  else if (symbol === "ETH") text = "Ξ";
  else if (symbol === "SOL") text = "SOL";
  else if (symbol === "USDC") text = "$";
  
  return (
    <div 
      className={`flex items-center justify-center rounded-full flex-shrink-0 shadow-sm ${className}`}
      style={{ 
        width: size, 
        height: size, 
        backgroundColor: colorHex,
        color: "white" 
      }}
      data-testid={`asset-icon-${symbol}`}
    >
      <span 
        className="font-bold tracking-tighter" 
        style={{ fontSize: Math.max(10, size * 0.4) }}
      >
        {text}
      </span>
    </div>
  );
}
