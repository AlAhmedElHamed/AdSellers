import React from 'react';
import {
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Box,
  Typography,
} from '@mui/material';
import {
  Language as LanguageIcon,
  Check as CheckIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { getDirection } from '../../i18n';

interface LanguageSwitcherProps {
  variant?: 'icon' | 'text' | 'both';
  size?: 'small' | 'medium' | 'large';
  color?: 'inherit' | 'primary' | 'secondary';
}

const languages = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    flag: '🇸🇦',
  },
];

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'icon',
  size = 'medium',
  color = 'inherit',
}) => {
  const { i18n, t } = useTranslation();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const currentLanguage = languages.find(lang => lang.code === i18n.language) || languages[0];

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLanguageChange = async (languageCode: string) => {
    await i18n.changeLanguage(languageCode);
    
    // Update document direction and lang attribute
    const direction = getDirection(languageCode);
    document.documentElement.dir = direction;
    document.documentElement.lang = languageCode;
    
    // Update body class for RTL styling
    if (direction === 'rtl') {
      document.body.classList.add('rtl');
    } else {
      document.body.classList.remove('rtl');
    }
    
    handleClose();
  };

  const renderButton = () => {
    switch (variant) {
      case 'text':
        return (
          <Box
            component="button"
            onClick={handleClick}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'inherit',
              fontSize: size === 'small' ? '0.875rem' : size === 'large' ? '1.125rem' : '1rem',
              '&:hover': {
                opacity: 0.7,
              },
            }}
          >
            <span>{currentLanguage.flag}</span>
            <Typography variant="body2" color={color}>
              {currentLanguage.nativeName}
            </Typography>
          </Box>
        );
      
      case 'both':
        return (
          <Box
            component="button"
            onClick={handleClick}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'inherit',
              '&:hover': {
                opacity: 0.7,
              },
            }}
          >
            <LanguageIcon color={color} fontSize={size} />
            <span>{currentLanguage.flag}</span>
            <Typography variant="body2" color={color}>
              {currentLanguage.nativeName}
            </Typography>
          </Box>
        );
      
      default: // 'icon'
        return (
          <Tooltip title={t('language.toggleLanguage')}>
            <IconButton
              onClick={handleClick}
              size={size}
              color={color}
              sx={{
                '& .MuiSvgIcon-root': {
                  fontSize: size === 'small' ? '1.25rem' : size === 'large' ? '1.75rem' : '1.5rem',
                },
              }}
            >
              <LanguageIcon />
            </IconButton>
          </Tooltip>
        );
    }
  };

  return (
    <>
      {renderButton()}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: {
            minWidth: 180,
            mt: 1,
          },
        }}
      >
        {languages.map((language) => (
          <MenuItem
            key={language.code}
            onClick={() => handleLanguageChange(language.code)}
            selected={language.code === i18n.language}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <ListItemIcon sx={{ minWidth: 'auto' }}>
              <span style={{ fontSize: '1.2em' }}>{language.flag}</span>
            </ListItemIcon>
            <ListItemText
              primary={language.nativeName}
              secondary={language.name !== language.nativeName ? language.name : undefined}
            />
            {language.code === i18n.language && (
              <CheckIcon color="primary" fontSize="small" />
            )}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default LanguageSwitcher;