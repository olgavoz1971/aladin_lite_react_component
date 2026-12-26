# AUTO GENERATED FILE - DO NOT EDIT

import typing  # noqa: F401
from typing_extensions import TypedDict, NotRequired, Literal # noqa: F401
from dash.development.base_component import Component, _explicitize_args
try:
    from dash.types import NumberType  # noqa: F401
except ImportError:
    # Backwards compatibility for dash<=4.1.0
    if typing.TYPE_CHECKING:
        raise
    NumberType = typing.Union[  # noqa: F401
        typing.SupportsFloat, typing.SupportsInt, typing.SupportsComplex
    ]

ComponentSingleType = typing.Union[str, int, float, Component, None]
ComponentType = typing.Union[
    ComponentSingleType,
    typing.Sequence[ComponentSingleType],
]


class AladinLiteReactComponent(Component):
    """An AladinLiteReactComponent component.


Keyword arguments:

- id (string; optional):
    The ID used to identify this component in Dash callbacks.

- allowFullZoomout (boolean; default False):
    Lets the field of view grow beyond 180 degrees (v2 option of the
    same name). Read once, when the map starts.

- clickedCoordinates (dict; optional)

    `clickedCoordinates` is a dict with keys:

    - ra (number; required)

    - dec (number; required)

- doubleClickedCoordinates (dict; optional)

    `doubleClickedCoordinates` is a dict with keys:

    - ra (number; required)

    - dec (number; required)

- fov (number; default 2):
    The FOV of the display.

- graticule (number; optional):
    Our own RA and Dec lines with labels, every so many degrees (for
    example 30), at any field of view; None draws none. v2's own grid
    (showCooGrid) stops above 60 degrees.

- height (number; default 500):
    Aladin window height.

- moc (dict; optional):
    A sky area (IVOA MOC) drawn under the stars and shapes, for
    example the coverage of a survey. A new value replaces the old
    one; None draws none. Cells larger than order 3 are split before
    drawing, because Aladin Lite v2 draws them wrong.

    `moc` is a dict with keys:

    - json (dict with strings as keys and values of type list of numbers; required):
        MOC in the JSON serialisation (IVOA MOC 2.0): order (as text)
        to a list of NESTED HEALPix cell numbers, ICRS.

    - name (string; optional):
        Layer name; the layer of a name is kept and shown again when
        the name returns.

    - color (string; optional):
        CSS colour, '#ffcc00' if not given.

    - opacity (number; optional):
        0 to 1, 0.3 if not given.

- selectedStar (dict; optional)

    `selectedStar` is a dict with keys:

    - ra (number; optional)

    - dec (number; optional)

    - name (string; optional)

- shapes (list of dicts; optional):
    Circles and lines drawn over the sky. All positions and the radius
    are in degrees. A new list replaces the old one.

    `shapes` is a list of dicts with keys:

    - type (a value equal to: 'circle', 'line'; required):
        'circle' needs ra, dec and radius; 'line' needs points.

    - ra (number; optional)

    - dec (number; optional)

    - radius (number; optional)

    - points (list of list of numberss; optional):
        Two or more [ra, dec] pairs.

    - color (string; optional):
        CSS colour, 'red' if not given.

    - lineWidth (number; optional):
        Pixels, 2 if not given.

- showCooGrid (boolean; default False):
    Draws the RA and Dec grid lines. Can change while the map is open.

- stars (list of dicts; optional):
    list of Marked objects. A new list replaces the old one without a
    restart of Aladin.

    `stars` is a list of dicts with keys:

    - ra (number; required)

    - dec (number; required)

    - name (string; optional)

- survey (dict; optional):
    Sky image: a HiPS given by its address. Without it DSS coloured of
    China-VO is shown.

    `survey` is a dict with keys:

    - url (string; required)

    - maxOrder (number; required):
        hips_order in the file \"properties\" at that address.

    - name (string; optional)

    - frame (string; optional):
        'equatorial' (if not given) or 'galactic'.

    - imgFormat (string; optional):
        'jpg' (if not given) or 'png'.

- target (string; default '03 47 00.00 +24 07 00.0'):
    The target to display.

- width (number; default 500):
    Aladin window width."""
    _children_props: typing.List[str] = []
    _base_nodes = ['children']
    _namespace = 'aladin_lite_react_component'
    _type = 'AladinLiteReactComponent'
    Stars = TypedDict(
        "Stars",
            {
            "ra": NumberType,
            "dec": NumberType,
            "name": NotRequired[str]
        }
    )

    Shapes = TypedDict(
        "Shapes",
            {
            "type": Literal["circle", "line"],
            "ra": NotRequired[NumberType],
            "dec": NotRequired[NumberType],
            "radius": NotRequired[NumberType],
            "points": NotRequired[typing.Sequence[typing.Sequence[NumberType]]],
            "color": NotRequired[str],
            "lineWidth": NotRequired[NumberType]
        }
    )

    Moc = TypedDict(
        "Moc",
            {
            "json": typing.Dict[typing.Union[str, float, int], typing.Sequence[NumberType]],
            "name": NotRequired[str],
            "color": NotRequired[str],
            "opacity": NotRequired[NumberType]
        }
    )

    Survey = TypedDict(
        "Survey",
            {
            "url": str,
            "maxOrder": NumberType,
            "name": NotRequired[str],
            "frame": NotRequired[str],
            "imgFormat": NotRequired[str]
        }
    )

    SelectedStar = TypedDict(
        "SelectedStar",
            {
            "ra": NotRequired[NumberType],
            "dec": NotRequired[NumberType],
            "name": NotRequired[str]
        }
    )

    ClickedCoordinates = TypedDict(
        "ClickedCoordinates",
            {
            "ra": NumberType,
            "dec": NumberType
        }
    )

    DoubleClickedCoordinates = TypedDict(
        "DoubleClickedCoordinates",
            {
            "ra": NumberType,
            "dec": NumberType
        }
    )


    def __init__(
        self,
        id: typing.Optional[typing.Union[str, dict]] = None,
        width: typing.Optional[NumberType] = None,
        height: typing.Optional[NumberType] = None,
        target: typing.Optional[str] = None,
        fov: typing.Optional[NumberType] = None,
        stars: typing.Optional[typing.Sequence["Stars"]] = None,
        shapes: typing.Optional[typing.Sequence["Shapes"]] = None,
        moc: typing.Optional["Moc"] = None,
        showCooGrid: typing.Optional[bool] = None,
        graticule: typing.Optional[NumberType] = None,
        allowFullZoomout: typing.Optional[bool] = None,
        survey: typing.Optional["Survey"] = None,
        selectedStar: typing.Optional["SelectedStar"] = None,
        clickedCoordinates: typing.Optional["ClickedCoordinates"] = None,
        doubleClickedCoordinates: typing.Optional["DoubleClickedCoordinates"] = None,
        **kwargs
    ):
        self._prop_names = ['id', 'allowFullZoomout', 'clickedCoordinates', 'doubleClickedCoordinates', 'fov', 'graticule', 'height', 'moc', 'selectedStar', 'shapes', 'showCooGrid', 'stars', 'survey', 'target', 'width']
        self._valid_wildcard_attributes =            []
        self.available_properties = ['id', 'allowFullZoomout', 'clickedCoordinates', 'doubleClickedCoordinates', 'fov', 'graticule', 'height', 'moc', 'selectedStar', 'shapes', 'showCooGrid', 'stars', 'survey', 'target', 'width']
        self.available_wildcard_properties =            []
        _explicit_args = kwargs.pop('_explicit_args')
        _locals = locals()
        _locals.update(kwargs)  # For wildcard attrs and excess named props
        args = {k: _locals[k] for k in _explicit_args}

        super(AladinLiteReactComponent, self).__init__(**args)

setattr(AladinLiteReactComponent, "__init__", _explicitize_args(AladinLiteReactComponent.__init__))
