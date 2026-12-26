# aladin lite react component

aladin lite react component is a Dash component library.

## Version 0.0.10

- A page can hold more than one map: every map draws into its own div
  (`aladin-lite-div-<id>-<n>`), not into one fixed `aladin-lite-div`.

## Version 0.0.9

- `showCooGrid` draws the RA and Dec grid lines; it can change while the map is open.
- `allowFullZoomout` lets the field of view grow beyond 180 degrees (read when the map starts).
- `graticule` draws labelled RA and Dec lines every so many degrees (for example 30) at any
  field of view, since v2's own grid stops above 60 degrees.
- All three are optional and off by default, as before.

## Version 0.0.8

- `moc` draws a sky area (IVOA MOC, JSON serialisation), for example the coverage of a
  survey. A new value replaces the old one; `None` draws none. Optional: older pages work as before.
- Aladin Lite v2 draws large HEALPix cells (order 0-2) with holes and streaks, so cells larger
  than order 3 are split into their order-3 children first. The area is the same.

```python
AladinLiteReactComponent(
    target='203.73 26.45', fov=60,
    moc={'name': 'ZTF', 'json': {'1': [17, 18, 19], '2': [65, 66, 67]}, 'color': '#ffcc00', 'opacity': 0.3},
)
```

## Version 0.0.7

- Fix: `stars`, `shapes` or `selectedStar` given while Aladin was still loading were sometimes
  never drawn (after a page reload with an empty browser cache). The Aladin instance and its
  catalogue are now kept on the component itself, not in React state, which is applied later.
- A `selectedStar` given before Aladin is ready is selected once it is.

## Version 0.0.6

New, and optional (older pages work as before):

- `stars` can change while the map is open. Before, only the first list was read.
- `shapes` draws circles and lines.
- `survey` chooses the sky image.
- A second click on the selected star keeps it highlighted. Before, Aladin removed the highlight.

```python
AladinLiteReactComponent(
    target='269.448167 4.743738', fov=0.1,
    stars=[{'name': "Barnard's star", 'ra': 269.448167, 'dec': 4.743738}],
    shapes=[  # degrees
        {'type': 'circle', 'ra': 269.448167, 'dec': 4.743738, 'radius': 6 / 3600, 'color': 'white'},
        {'type': 'line', 'points': [[269.452, 4.6934], [269.4453, 4.7797]], 'color': '#ff4d6d', 'lineWidth': 3},
    ],
    survey={  # maxOrder is hips_order in the file "properties" of the survey
        'name': 'Pan-STARRS DR1', 'maxOrder': 11,
        'url': 'https://alasky.cds.unistra.fr/Pan-STARRS/DR1/color-z-zg-g',
    },
)
```

## The viewer

The component embeds [Aladin Lite](https://github.com/cds-astro/aladin-lite) **v2** (canvas, dated 2020-08-24 in the bundled script), not v3 WebGL. Dash serves `aladin.min.js`, `aladin.min.css`, and `jquery-1.12.4.min.js` from this package. The page does not load the viewer from `aladin.u-strasbg.fr`. Aladin Lite is GPL-3; its licence is `aladin_lite_react_component/aladin-lite.COPYING`. Leave the Aladin logo in the view.

The sky opens on **DSS coloured China** (a direct HiPS URL, not a CDS survey id):

`https://hips.china-vo.org/m/CDS_P_DSS2_color`

Startup telemetry to Strasbourg is off (`log: false`).

The build files (`webpack.config.js`, `.babelrc`, `src/lib/index.js`) are in this repository; run `npm install`
once to get the packages they need. The Python class and `metadata.json` come from
`dash-generate-components ./src/lib/components aladin_lite_react_component -p package-info.json`; version 0.0.6 was
generated with Dash 2.18, whose plain style also works with newer Dash.

After editing that source file, rebuild and reinstall. The running app serves the built `aladin_lite_react_component.min.js`, not the React source:

```
$ npm run build:js
$ pip install --no-deps --force-reinstall .
```

Then reload the page.

Get started with:
1. Install Dash and its dependencies: https://dash.plotly.com/installation
2. Run `python usage.py`
3. Visit http://localhost:8050 in your web browser

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md)

### Install dependencies

If you have selected install_dependencies during the prompt, you can skip this part.

1. Install npm packages
    ```
    $ npm install
    ```
2. Create a virtual env and activate.
    ```
    $ virtualenv venv
    $ . venv/bin/activate
    ```
    _Note: venv\Scripts\activate for windows_

3. Install python packages required to build components.
    ```
    $ pip install -r requirements.txt
    ```
4. Install the python packages for testing (optional)
    ```
    $ pip install -r tests/requirements.txt
    ```

### Write your component code in `src/lib/components/AladinLiteReactComponent.react.js`.

- The demo app is in `src/demo` and you will import your example component code into your demo app.
- Test your code in a Python environment:
    1. Build your code
        ```
        $ npm run build
        ```
    2. Run and modify the `usage.py` sample dash app:
        ```
        $ python usage.py
        ```
- Write tests for your component.
    - A sample test is available in `tests/test_usage.py`, it will load `usage.py` and you can then automate interactions with selenium.
    - Run the tests with `$ pytest tests`.
    - The Dash team uses these types of integration tests extensively. Browse the Dash component code on GitHub for more examples of testing (e.g. https://github.com/plotly/dash-core-components)
- Add custom styles to your component by putting your custom CSS files into your distribution folder (`aladin_lite_react_component`).
    - Make sure that they are referenced in `MANIFEST.in` so that they get properly included when you're ready to publish your component.
    - Make sure the stylesheets are added to the `_css_dist` dict in `aladin_lite_react_component/__init__.py` so dash will serve them automatically when the component suite is requested.
- [Review your code](./review_checklist.md)

### Create a production build and publish:

1. Build your code:
    ```
    $ npm run build
    ```
2. Create a Python distribution
    ```
    $ python setup.py sdist bdist_wheel
    ```
    This will create source and wheel distribution in the generated the `dist/` folder.
    See [PyPA](https://packaging.python.org/guides/distributing-packages-using-setuptools/#packaging-your-project)
    for more information.

3. Test your tarball by copying it into a new environment and installing it locally:
    ```
    $ pip install aladin_lite_react_component-0.0.4.tar.gz
    ```

4. If it works, then you can publish the component to NPM and PyPI:
    1. Publish on PyPI
        ```
        $ twine upload dist/*
        ```
    2. Cleanup the dist folder (optional)
        ```
        $ rm -rf dist
        ```
    3. Publish on NPM (Optional if chosen False in `publish_on_npm`)
        ```
        $ npm publish
        ```
        _Publishing your component to NPM will make the JavaScript bundles available on the unpkg CDN. By default, Dash serves the component library's CSS and JS locally, but if you choose to publish the package to NPM you can set `serve_locally` to `False` and you may see faster load times._

5. Share your component with the community! https://community.plotly.com/c/dash
    1. Publish this repository to GitHub
    2. Tag your GitHub repository with the plotly-dash tag so that it appears here: https://github.com/topics/plotly-dash
    3. Create a post in the Dash community forum: https://community.plotly.com/c/dash
