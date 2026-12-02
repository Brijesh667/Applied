'use client';;
import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';

import {
  motionTokens,
  ReducedMotionConfig,
  useMotionTokens,
  useShouldReduceMotion,
  useTempoTransition,
} from './bottom-navigation-motion';
import { mergeRefs } from './bottom-navigation-anchored';

const HIGHLIGHT_TRANSITION = motionTokens.spring.highlight;

const INSTANT = { duration: 0 };

function cn(...classes) {
  return classes.filter(Boolean).join(' ') || undefined;
}

const DEFAULT_BOUNDS_OFFSET = {
  top: 0,
  left: 0,
  width: 0,
  height: 0,
};

const HOVER_QUERY = '(hover: hover) and (pointer: fine)';

function subscribeToHoverCapability(onChange) {
  const mql = window.matchMedia(HOVER_QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

function useCanHover() {
  return React.useSyncExternalStore(
    subscribeToHoverCapability,
    () => window.matchMedia(HOVER_QUERY).matches,
    () => false,
  );
}

function ParentHighlight({
  bounds,
  transition,
  exitDelay,
  className,
  style
}) {
  const reduceMotion = useShouldReduceMotion();
  const moveTransition = reduceMotion
    ? {
        ...transition,
        top: INSTANT,
        left: INSTANT,
        width: INSTANT,
        height: INSTANT,
      }
    : transition;

  return (
    <AnimatePresence initial={false} mode="wait">
      {bounds && (
        <motion.div
          data-slot="motion-highlight"
          animate={{
            top: bounds.top,
            left: bounds.left,
            width: bounds.width,
            height: bounds.height,
            opacity: 1,
          }}
          initial={{
            top: bounds.top,
            left: bounds.left,
            width: bounds.width,
            height: bounds.height,
            opacity: 0,
          }}
          exit={{
            opacity: 0,
            transition: {
              ...transition,
              delay: (transition?.delay ?? 0) + (exitDelay ?? 0) / 1000,
            },
          }}
          transition={moveTransition}
          style={{ position: 'absolute', zIndex: 0, ...style }}
          className={className}
        />
      )}
    </AnimatePresence>
  );
}

const HighlightContext = React.createContext(undefined);

function useHighlight() {
  const context = React.useContext(HighlightContext);
  if (!context) {
    throw new Error('useHighlight must be used within a HighlightProvider');
  }
  return context;
}

function Highlight(
  {
    ref,
    ...props
  }
) {
  const {
    as: Component = 'div',
    children,
    value,
    defaultValue,
    onValueChange,
    className,
    style,
    transition: transitionProp,
    hover = false,
    click = true,
    enabled = true,
    controlledItems,
    disabled = false,
    exitDelay: exitDelayProp = 200,
    mode = 'children',
  } = props;

  const { tempo } = useMotionTokens();
  const transition = useTempoTransition(transitionProp ?? HIGHLIGHT_TRANSITION);
  const exitDelay = exitDelayProp * tempo;

  const localRef = React.useRef(null);
  React.useImperativeHandle(ref, () => localRef.current);

  const propsBoundsOffset = (props)?.boundsOffset;
  const boundsOffset = propsBoundsOffset ?? DEFAULT_BOUNDS_OFFSET;
  const boundsOffsetTop = boundsOffset.top ?? 0;
  const boundsOffsetLeft = boundsOffset.left ?? 0;
  const boundsOffsetWidth = boundsOffset.width ?? 0;
  const boundsOffsetHeight = boundsOffset.height ?? 0;

  const boundsOffsetRef = React.useRef({
    top: boundsOffsetTop,
    left: boundsOffsetLeft,
    width: boundsOffsetWidth,
    height: boundsOffsetHeight,
  });

  React.useEffect(() => {
    boundsOffsetRef.current = {
      top: boundsOffsetTop,
      left: boundsOffsetLeft,
      width: boundsOffsetWidth,
      height: boundsOffsetHeight,
    };
  }, [
    boundsOffsetTop,
    boundsOffsetLeft,
    boundsOffsetWidth,
    boundsOffsetHeight,
  ]);

  const controlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? null);
  const activeValue = controlled ? value : internalValue;
  const [values, setValues] = React.useState({ current: activeValue ?? null, previous: null, changes: 0 });
  if (values.current !== (activeValue ?? null))
    setValues({
      current: activeValue ?? null,
      previous: values.current,
      changes: values.changes + 1,
    });
  const [boundsState, setBoundsState] = React.useState(null);
  const [activeClassNameState, setActiveClassNameState] =
    React.useState('');

  const safeSetActiveValue = (id) => {
    if (id === activeValue) return;
    if (!controlled) setInternalValue(id);
    onValueChange?.(id);
  };

  const safeSetBoundsRef = React.useRef(undefined);

  React.useEffect(() => {
    safeSetBoundsRef.current = (bounds) => {
      if (!localRef.current) return;

      const containerRect = localRef.current.getBoundingClientRect();
      const offset = boundsOffsetRef.current;
      const newBounds = {
        top: bounds.top - containerRect.top + offset.top,
        left: bounds.left - containerRect.left + offset.left,
        width: bounds.width + offset.width,
        height: bounds.height + offset.height,
      };

      setBoundsState((prev) => {
        if (
          prev &&
          prev.top === newBounds.top &&
          prev.left === newBounds.left &&
          prev.width === newBounds.width &&
          prev.height === newBounds.height
        ) {
          return prev;
        }
        return newBounds;
      });
    };
  });

  const safeSetBounds = (bounds) => {
    safeSetBoundsRef.current?.(bounds);
  };

  const clearBounds = React.useCallback(() => {
    setBoundsState((prev) => (prev === null ? prev : null));
  }, []);

  React.useEffect(() => {
    if (defaultValue !== undefined) setInternalValue(defaultValue);
  }, [defaultValue]);

  const id = React.useId();

  React.useEffect(() => {
    if (mode !== 'parent') return;
    const container = localRef.current;
    if (!container) return;

    const onScroll = () => {
      if (!activeValue) return;
      const activeEl = container.querySelector(`[data-value="${activeValue}"][data-highlight="true"]`);
      if (activeEl)
        safeSetBoundsRef.current?.(activeEl.getBoundingClientRect());
    };

    container.addEventListener('scroll', onScroll, { passive: true });
    return () => container.removeEventListener('scroll', onScroll);
  }, [mode, activeValue]);

  const render = (children) => {
    if (mode === 'parent') {
      return (
        <Component
          ref={localRef}
          data-slot="motion-highlight-container"
          style={{ position: 'relative', zIndex: 1 }}
          className={(props)?.containerClassName}
        >
          <ParentHighlight
            bounds={boundsState}
            transition={transition}
            exitDelay={exitDelay}
            style={style}
            className={cn(className, activeClassNameState)}
          />
          {children}
        </Component>
      );
    }

    return children;
  };

  return (
    <HighlightContext.Provider
      value={{
        mode,
        activeValue,
        previousValue: values.previous,
        changes: values.changes,
        setActiveValue: safeSetActiveValue,
        id,
        hover,
        click,
        className,
        style,
        transition,
        disabled,
        enabled,
        exitDelay,
        setBounds: safeSetBounds,
        clearBounds,
        activeClassName: activeClassNameState,
        setActiveClassName: setActiveClassNameState,
        forceUpdateBounds: (props)
          ?.forceUpdateBounds,
      }}
    >
      <ReducedMotionConfig>
        {enabled
          ? controlledItems
            ? render(children)
            : render(
                React.Children.map(children, (child, index) => (
                  <HighlightItem key={index} className={props?.itemsClassName}>
                    {child}
                  </HighlightItem>
                )),
              )
          : children}
      </ReducedMotionConfig>
    </HighlightContext.Provider>
  );
}

function getNonOverridingDataAttributes(element, dataAttributes) {
  return Object.keys(dataAttributes).reduce((acc, key) => {
    if ((element.props)[key] === undefined) {
      acc[key] = dataAttributes[key];
    }
    return acc;
  }, {});
}

function HighlightItem(
  {
    ref,
    as,
    children,
    id,
    value,
    className,
    style,
    transition,
    disabled,
    activeClassName,
    exitDelay,
    asChild = false,
    forceUpdateBounds,
    onClick,
    onMouseEnter,
    onMouseLeave,
    ...props
  }
) {
  const itemId = React.useId();
  const {
    activeValue,
    previousValue,
    changes,
    setActiveValue,
    mode,
    setBounds,
    clearBounds,
    hover,
    click,
    enabled,
    className: contextClassName,
    style: contextStyle,
    transition: contextTransition,
    id: contextId,
    disabled: contextDisabled,
    exitDelay: contextExitDelay,
    forceUpdateBounds: contextForceUpdateBounds,
    setActiveClassName,
  } = useHighlight();

  const Component = as ?? 'div';
  const element = children;
  const childValue =
    id ?? value ?? element.props?.['data-value'] ?? element.props?.id ?? itemId;
  const isActive = activeValue === childValue;
  const handOff = activeValue !== null;
  const handedTo =
    isActive && previousValue !== null && previousValue !== childValue;
  const [surfaceKey, setSurfaceKey] = React.useState('rest');
  const wantedKey = handedTo ? `to-${changes}` : surfaceKey;
  if (wantedKey !== surfaceKey) setSurfaceKey(wantedKey);
  const isDisabled = disabled === undefined ? contextDisabled : disabled;
  const { tempo } = useMotionTokens();
  const ownTransition = useTempoTransition(transition);
  const itemTransition = ownTransition ?? contextTransition;
  const itemExitDelay =
    exitDelay === undefined ? contextExitDelay : exitDelay * tempo;
  const fade = {
    hidden: (handingOff) => ({
      opacity: 0,
      transition: handingOff
        ? { duration: 0 }
        : {
            ...itemTransition,
            delay: (itemTransition?.delay ?? 0) + (itemExitDelay ?? 0) / 1000,
          },
    }),
    shown: { opacity: 1 },
  };

  const canHover = useCanHover();

  const localRef = React.useRef(null);
  React.useImperativeHandle(ref, () => localRef.current);

  const childRef = React.isValidElement(children)
    ? (children).props.ref
    : undefined;
  const refCallback = React.useMemo(
    () => mergeRefs(localRef, childRef),
    [childRef],
  );

  React.useEffect(() => {
    if (mode !== 'parent') return;
    let rafId;
    let previousBounds = null;
    const shouldUpdateBounds =
      forceUpdateBounds === true ||
      (contextForceUpdateBounds && forceUpdateBounds !== false);

    const updateBounds = () => {
      if (!localRef.current) return;

      const bounds = localRef.current.getBoundingClientRect();

      if (shouldUpdateBounds) {
        if (
          previousBounds &&
          previousBounds.top === bounds.top &&
          previousBounds.left === bounds.left &&
          previousBounds.width === bounds.width &&
          previousBounds.height === bounds.height
        ) {
          rafId = requestAnimationFrame(updateBounds);
          return;
        }
        previousBounds = bounds;
        rafId = requestAnimationFrame(updateBounds);
      }

      setBounds(bounds);
    };

    let observer;
    if (isActive && isDisabled) clearBounds();
    else if (isActive) {
      updateBounds();
      setActiveClassName(activeClassName ?? '');
      const node = localRef.current;
      if (node && !shouldUpdateBounds) {
        observer = new window.ResizeObserver(() => updateBounds());
        observer.observe(node);
        const container = node.closest(
          '[data-slot="motion-highlight-container"]',
        );
        if (container) observer.observe(container);
      }
    } else if (!activeValue) clearBounds();

    return () => {
      observer?.disconnect();
      if (shouldUpdateBounds) cancelAnimationFrame(rafId);
    };
  }, [
    mode,
    isActive,
    isDisabled,
    activeValue,
    setBounds,
    clearBounds,
    activeClassName,
    setActiveClassName,
    forceUpdateBounds,
    contextForceUpdateBounds,
  ]);

  if (!React.isValidElement(children)) return children;

  const dataAttributes = {
    'data-active': isActive ? 'true' : 'false',
    'data-disabled': isDisabled,
    'data-value': childValue,
    'data-highlight': true,
  };

  const own = {
    onClick,
    onMouseEnter,
    onMouseLeave
  };
  const handler =
    (
      name,
      next,
      active,
    ) =>
    (e) => {
      if (active) setActiveValue(next);
      if (asChild) element.props[name]?.(e);
      own[name]?.(e);
    };

  const handlers = {
    onMouseEnter: handler('onMouseEnter', childValue, hover && canHover),
    onMouseLeave: handler('onMouseLeave', null, hover && canHover),
    onClick: handler('onClick', childValue, !hover && click),
  };

  if (asChild) {
    if (mode === 'children') {
      return React.cloneElement(
        element,
        {
          key: childValue,
          ref: refCallback,
          className: cn('relative', element.props.className),
          ...getNonOverridingDataAttributes(element, {
            ...dataAttributes,
            'data-slot': 'motion-highlight-item-container',
          }),
          ...props,
          ...handlers,
        },
        <>
          <AnimatePresence initial={false} custom={handOff}>
            {isActive && !isDisabled && (
              <motion.div
                key={wantedKey}
                layoutId={`transition-background-${contextId}`}
                data-slot="motion-highlight"
                style={{
                  position: 'absolute',
                  zIndex: 0,
                  ...contextStyle,
                  ...style,
                }}
                className={cn(contextClassName, activeClassName)}
                transition={itemTransition}
                layoutCrossfade={false}
                custom={handOff}
                variants={fade}
                initial={handedTo ? false : 'hidden'}
                animate="shown"
                exit="hidden"
                {...dataAttributes}
              />
            )}
          </AnimatePresence>

          <Component
            data-slot="motion-highlight-item"
            style={{ position: 'relative', zIndex: 1 }}
            className={className}
            {...dataAttributes}
          >
            {children}
          </Component>
        </>,
      );
    }

    return React.cloneElement(element, {
      ref: refCallback,
      ...getNonOverridingDataAttributes(element, {
        ...dataAttributes,
        'data-slot': 'motion-highlight-item',
      }),
      ...handlers,
    });
  }

  return enabled ? (
    <Component
      key={childValue}
      ref={localRef}
      data-slot="motion-highlight-item-container"
      className={cn(mode === 'children' && 'relative', className)}
      {...dataAttributes}
      {...props}
      {...handlers}
    >
      {mode === 'children' && (
        <AnimatePresence initial={false} custom={handOff}>
          {isActive && !isDisabled && (
            <motion.div
              key={wantedKey}
              layoutId={`transition-background-${contextId}`}
              data-slot="motion-highlight"
              style={{
                position: 'absolute',
                zIndex: 0,
                ...contextStyle,
                ...style,
              }}
              className={cn(contextClassName, activeClassName)}
              transition={itemTransition}
              layoutCrossfade={false}
              custom={handOff}
              variants={fade}
              initial={handedTo ? false : 'hidden'}
              animate="shown"
              exit="hidden"
              {...dataAttributes}
            />
          )}
        </AnimatePresence>
      )}

      {React.cloneElement(element, {
        style: { position: 'relative', zIndex: 1, ...element.props.style },
        className: element.props.className,
        ...getNonOverridingDataAttributes(element, {
          ...dataAttributes,
          'data-slot': 'motion-highlight-item',
        }),
      })}
    </Component>
  ) : (
    children
  );
}

export { Highlight, HighlightItem, useHighlight };
