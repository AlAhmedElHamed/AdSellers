import React from 'react';
import { Box, BoxProps } from '@mui/material';
import { useThemeContext } from '../../contexts/ThemeContext';

interface LogoProps extends Omit<BoxProps, 'component'> {
  size?: 'small' | 'medium' | 'large' | number;
  variant?: 'full' | 'icon';
}

const Logo: React.FC<LogoProps> = ({ 
  size = 'medium', 
  variant = 'full',
  sx,
  ...props 
}) => {
  const { isDark } = useThemeContext();
  
  const getSizeValue = () => {
    if (typeof size === 'number') return size;
    
    const sizeMap = {
      small: variant === 'full' ? 120 : 32,
      medium: variant === 'full' ? 160 : 40,
      large: variant === 'full' ? 200 : 48,
    };
    
    return sizeMap[size];
  };

  const logoSrc = isDark ? '/adsellers-white.png' : '/Adsellers-black.png';
  const sizeValue = getSizeValue();
  
  return (
    <Box
      component="img"
      src={logoSrc}
      alt="AdSellers"
      sx={{
        height: variant === 'full' ? 'auto' : sizeValue,
        width: variant === 'full' ? sizeValue : 'auto',
        maxWidth: '100%',
        objectFit: 'contain',
        ...sx,
      }}
      {...props}
    />
  );
};

export default Logo;
