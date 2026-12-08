import React, { useState } from 'react';
import type { TextInput } from 'react-native';
import TextField from './TextField';
import IconAction from './IconAction';
import { colors } from '../theme';

type PasswordFieldProps = Omit<React.ComponentProps<typeof TextField>, 'secureTextEntry' | 'trailing'>;

/** Campo de senha com botão de mostrar/ocultar, como pedem os padrões do iOS e do Android. */
const PasswordField = React.forwardRef<React.ComponentRef<typeof TextInput>, PasswordFieldProps>(
  function PasswordField(props, ref) {
    const [visible, setVisible] = useState(false);

    return (
      <TextField
        ref={ref}
        {...props}
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoCorrect={false}
        trailing={
          <IconAction
            icon={visible ? 'eye-off-outline' : 'eye-outline'}
            label={visible ? 'Ocultar senha' : 'Mostrar senha'}
            size={20}
            color={colors.mutedLabel}
            onPress={() => setVisible((v) => !v)}
            className="rounded-xl data-[active=true]:bg-aisle-gray"
          />
        }
      />
    );
  },
);

export default PasswordField;
