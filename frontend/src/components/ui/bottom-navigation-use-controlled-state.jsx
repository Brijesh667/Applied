'use client';;
import * as React from 'react';

export function useControlledState(props) {
  const { value, defaultValue, onChange } = props;

  const controlled = value !== undefined;
  const [internalState, setInternalState] = React.useState(defaultValue);
  const state = controlled ? value : internalState;

  const setState = React.useCallback(
    (next, ...args) => {
      if (!controlled) setInternalState(next);
      onChange?.(next, ...args);
    },
    [controlled, onChange],
  );

  return [state, setState];
}
