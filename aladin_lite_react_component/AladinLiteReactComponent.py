# AUTO GENERATED FILE - DO NOT EDIT

from dash.development.base_component import Component, _explicitize_args


class AladinLiteReactComponent(Component):
    """An AladinLiteReactComponent component.


Keyword arguments:

- id (string; optional):
    The ID used to identify this component in Dash callbacks.

- clickedCoordinates (dict; optional)

    `clickedCoordinates` is a dict with keys:

    - dec (number; required)

    - ra (number; required)

- doubleClickedCoordinates (dict; optional)

    `doubleClickedCoordinates` is a dict with keys:

    - dec (number; required)

    - ra (number; required)

- fov (number; default 2):
    The FOV of the display.

- height (number; default 500):
    Aladin window height.

- selectedStar (dict; optional)

    `selectedStar` is a dict with keys:

    - dec (number; optional)

    - name (string; optional)

    - ra (number; optional)

- shapes (list of dicts; optional):
    Circles and lines drawn over the sky. All positions and the radius
    are in degrees. A new list replaces the old one.

    `shapes` is a list of dicts with keys:

    - color (string; optional):
        CSS colour, 'red' if not given.

    - dec (number; optional)

    - lineWidth (number; optional):
        Pixels, 2 if not given.

    - points (list of list of numberss; optional):
        Two or more [ra, dec] pairs.

    - ra (number; optional)

    - radius (number; optional)

    - type (a value equal to: 'circle', 'line'; required):
        'circle' needs ra, dec and radius; 'line' needs points.

- stars (list of dicts; optional):
    list of Marked objects. A new list replaces the old one without a
    restart of Aladin.

    `stars` is a list of dicts with keys:

    - dec (number; required)

    - name (string; optional)

    - ra (number; required)

- survey (dict; optional):
    Sky image: a HiPS given by its address. Without it DSS coloured of
    China-VO is shown.

    `survey` is a dict with keys:

    - frame (string; optional):
        'equatorial' (if not given) or 'galactic'.

    - imgFormat (string; optional):
        'jpg' (if not given) or 'png'.

    - maxOrder (number; required):
        hips_order in the file \"properties\" at that address.

    - name (string; optional)

    - url (string; required)

- target (string; default '03 47 00.00 +24 07 00.0'):
    The target to display.

- width (number; default 500):
    Aladin window width."""
    _children_props = []
    _base_nodes = ['children']
    _namespace = 'aladin_lite_react_component'
    _type = 'AladinLiteReactComponent'
    @_explicitize_args
    def __init__(self, id=Component.UNDEFINED, width=Component.UNDEFINED, height=Component.UNDEFINED, target=Component.UNDEFINED, fov=Component.UNDEFINED, stars=Component.UNDEFINED, shapes=Component.UNDEFINED, survey=Component.UNDEFINED, selectedStar=Component.UNDEFINED, clickedCoordinates=Component.UNDEFINED, doubleClickedCoordinates=Component.UNDEFINED, **kwargs):
        self._prop_names = ['id', 'clickedCoordinates', 'doubleClickedCoordinates', 'fov', 'height', 'selectedStar', 'shapes', 'stars', 'survey', 'target', 'width']
        self._valid_wildcard_attributes =            []
        self.available_properties = ['id', 'clickedCoordinates', 'doubleClickedCoordinates', 'fov', 'height', 'selectedStar', 'shapes', 'stars', 'survey', 'target', 'width']
        self.available_wildcard_properties =            []
        _explicit_args = kwargs.pop('_explicit_args')
        _locals = locals()
        _locals.update(kwargs)  # For wildcard attrs and excess named props
        args = {k: _locals[k] for k in _explicit_args}

        super(AladinLiteReactComponent, self).__init__(**args)
