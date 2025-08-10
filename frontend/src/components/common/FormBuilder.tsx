import React from 'react';
import {
  Box,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormHelperText,
  Checkbox,
  FormControlLabel,
  RadioGroup,
  Radio,
  Switch,
  Slider,
  Typography,
  Autocomplete,
  Chip,
  Button,
  Grid,
  Divider,
} from '@mui/material';
import { DatePicker, TimePicker, DateTimePicker } from '@mui/x-date-pickers';
import { Controller, useFormContext, FieldError } from 'react-hook-form';
import { Upload, Delete } from '@mui/icons-material';

export interface FormFieldOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface FormField {
  name: string;
  type:
    | 'text'
    | 'email'
    | 'password'
    | 'number'
    | 'textarea'
    | 'select'
    | 'multiselect'
    | 'checkbox'
    | 'radio'
    | 'switch'
    | 'slider'
    | 'date'
    | 'time'
    | 'datetime'
    | 'autocomplete'
    | 'file'
    | 'divider'
    | 'heading';
  label?: string;
  placeholder?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  options?: FormFieldOption[];
  multiple?: boolean;
  min?: number;
  max?: number;
  step?: number;
  rows?: number;
  accept?: string; // for file inputs
  size?: 'small' | 'medium';
  fullWidth?: boolean;
  gridProps?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  conditional?: {
    field: string;
    value: any;
    operator?: 'equals' | 'not_equals' | 'includes' | 'not_includes';
  };
  validation?: {
    pattern?: RegExp;
    minLength?: number;
    maxLength?: number;
    custom?: (value: any) => string | boolean;
  };
}

export interface FormBuilderProps {
  fields: FormField[];
  spacing?: number;
  variant?: 'outlined' | 'filled' | 'standard';
  size?: 'small' | 'medium';
}

const FormBuilder: React.FC<FormBuilderProps> = ({
  fields,
  spacing = 2,
  variant = 'outlined',
  size = 'medium',
}) => {
  const {
    control,
    watch,
    formState: { errors },
    setValue,
  } = useFormContext();

  const watchedValues = watch();

  // Check if field should be shown based on conditional logic
  const shouldShowField = (field: FormField): boolean => {
    if (!field.conditional) return true;

    const { field: conditionField, value: conditionValue, operator = 'equals' } = field.conditional;
    const fieldValue = watchedValues[conditionField];

    switch (operator) {
      case 'equals':
        return fieldValue === conditionValue;
      case 'not_equals':
        return fieldValue !== conditionValue;
      case 'includes':
        return Array.isArray(fieldValue) && fieldValue.includes(conditionValue);
      case 'not_includes':
        return Array.isArray(fieldValue) && !fieldValue.includes(conditionValue);
      default:
        return true;
    }
  };

  // Get error message for field
  const getErrorMessage = (fieldName: string): string | undefined => {
    const error = errors[fieldName] as FieldError;
    return error?.message;
  };

  // Handle file upload
  const handleFileUpload = (fieldName: string, files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      setValue(fieldName, file);
    }
  };

  // Render individual field
  const renderField = (field: FormField) => {
    if (!shouldShowField(field)) return null;

    const commonProps = {
      size: field.size || size,
      fullWidth: field.fullWidth !== false,
      disabled: field.disabled,
      variant,
    };

    const errorMessage = getErrorMessage(field.name);
    const hasError = Boolean(errorMessage);

    switch (field.type) {
      case 'divider':
        return (
          <Grid item xs={12} key={field.name}>
            <Divider sx={{ my: 2 }} />
          </Grid>
        );

      case 'heading':
        return (
          <Grid item xs={12} key={field.name}>
            <Typography variant="h6" gutterBottom>
              {field.label}
            </Typography>
          </Grid>
        );

      case 'text':
      case 'email':
      case 'password':
      case 'number':
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <TextField
                {...controllerField}
                {...commonProps}
                label={field.label}
                placeholder={field.placeholder}
                type={field.type}
                error={hasError}
                helperText={errorMessage || field.helperText}
                required={field.required}
                inputProps={{
                  min: field.min,
                  max: field.max,
                  step: field.step,
                }}
              />
            )}
          />
        );

      case 'textarea':
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <TextField
                {...controllerField}
                {...commonProps}
                label={field.label}
                placeholder={field.placeholder}
                multiline
                rows={field.rows || 4}
                error={hasError}
                helperText={errorMessage || field.helperText}
                required={field.required}
              />
            )}
          />
        );

      case 'select':
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <FormControl {...commonProps} error={hasError}>
                <InputLabel required={field.required}>{field.label}</InputLabel>
                <Select
                  {...controllerField}
                  label={field.label}
                >
                  {field.options?.map((option) => (
                    <MenuItem
                      key={option.value}
                      value={option.value}
                      disabled={option.disabled}
                    >
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
                {(errorMessage || field.helperText) && (
                  <FormHelperText>
                    {errorMessage || field.helperText}
                  </FormHelperText>
                )}
              </FormControl>
            )}
          />
        );

      case 'multiselect':
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <Autocomplete
                {...controllerField}
                multiple
                options={field.options || []}
                getOptionLabel={(option) => option.label}
                value={controllerField.value || []}
                onChange={(_, newValue) => controllerField.onChange(newValue)}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      variant="outlined"
                      label={option.label}
                      {...getTagProps({ index })}
                      key={option.value}
                    />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    {...commonProps}
                    label={field.label}
                    placeholder={field.placeholder}
                    error={hasError}
                    helperText={errorMessage || field.helperText}
                    required={field.required}
                  />
                )}
              />
            )}
          />
        );

      case 'checkbox':
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <FormControlLabel
                control={
                  <Checkbox
                    {...controllerField}
                    checked={controllerField.value || false}
                    disabled={field.disabled}
                    size={field.size || size}
                  />
                }
                label={field.label}
              />
            )}
          />
        );

      case 'radio':
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <FormControl component="fieldset" error={hasError}>
                <Typography variant="subtitle2" gutterBottom>
                  {field.label}
                  {field.required && ' *'}
                </Typography>
                <RadioGroup
                  {...controllerField}
                  row={field.options && field.options.length <= 3}
                >
                  {field.options?.map((option) => (
                    <FormControlLabel
                      key={option.value}
                      value={option.value}
                      control={<Radio size={field.size || size} />}
                      label={option.label}
                      disabled={option.disabled || field.disabled}
                    />
                  ))}
                </RadioGroup>
                {(errorMessage || field.helperText) && (
                  <FormHelperText>
                    {errorMessage || field.helperText}
                  </FormHelperText>
                )}
              </FormControl>
            )}
          />
        );

      case 'switch':
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <FormControlLabel
                control={
                  <Switch
                    {...controllerField}
                    checked={controllerField.value || false}
                    disabled={field.disabled}
                    size={field.size || size}
                  />
                }
                label={field.label}
              />
            )}
          />
        );

      case 'slider':
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  {field.label}
                  {field.required && ' *'}
                </Typography>
                <Slider
                  {...controllerField}
                  min={field.min || 0}
                  max={field.max || 100}
                  step={field.step || 1}
                  valueLabelDisplay="auto"
                  disabled={field.disabled}
                  size={field.size || size}
                />
                {(errorMessage || field.helperText) && (
                  <FormHelperText error={hasError}>
                    {errorMessage || field.helperText}
                  </FormHelperText>
                )}
              </Box>
            )}
          />
        );

      case 'date':
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <DatePicker
                {...controllerField}
                label={field.label}
                disabled={field.disabled}
                slotProps={{
                  textField: {
                    ...commonProps,
                    error: hasError,
                    helperText: errorMessage || field.helperText,
                    required: field.required,
                  },
                }}
              />
            )}
          />
        );

      case 'time':
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <TimePicker
                {...controllerField}
                label={field.label}
                disabled={field.disabled}
                slotProps={{
                  textField: {
                    ...commonProps,
                    error: hasError,
                    helperText: errorMessage || field.helperText,
                    required: field.required,
                  },
                }}
              />
            )}
          />
        );

      case 'datetime':
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <DateTimePicker
                {...controllerField}
                label={field.label}
                disabled={field.disabled}
                slotProps={{
                  textField: {
                    ...commonProps,
                    error: hasError,
                    helperText: errorMessage || field.helperText,
                    required: field.required,
                  },
                }}
              />
            )}
          />
        );

      case 'file':
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  {field.label}
                  {field.required && ' *'}
                </Typography>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<Upload />}
                  disabled={field.disabled}
                  size={field.size || size}
                  fullWidth={field.fullWidth !== false}
                >
                  Choose File
                  <input
                    type="file"
                    hidden
                    accept={field.accept}
                    onChange={(e) => {
                      handleFileUpload(field.name, e.target.files);
                      controllerField.onChange(e.target.files?.[0]);
                    }}
                  />
                </Button>
                {controllerField.value && (
                  <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2">
                      {controllerField.value.name || 'File selected'}
                    </Typography>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => controllerField.onChange(null)}
                    >
                      <Delete fontSize="small" />
                    </Button>
                  </Box>
                )}
                {(errorMessage || field.helperText) && (
                  <FormHelperText error={hasError}>
                    {errorMessage || field.helperText}
                  </FormHelperText>
                )}
              </Box>
            )}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Grid container spacing={spacing}>
      {fields.map((field) => {
        const gridProps = field.gridProps || { xs: 12 };
        return (
          <Grid item {...gridProps} key={field.name}>
            {renderField(field)}
          </Grid>
        );
      })}
    </Grid>
  );
};

export default FormBuilder;