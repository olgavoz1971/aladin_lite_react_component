import React, { Component } from "react";
import PropTypes from 'prop-types';

// Direct HiPS URL (not a CDS survey id). v2 would otherwise fetch tiles from
// alasky.u-strasbg.fr, which this machine often cannot resolve.
const DEFAULT_SURVEY = {
    name: 'DSS coloured China',
    url: 'https://hips.china-vo.org/m/CDS_P_DSS2_color',
    maxOrder: 9,
};

// A.imageLayer omits maxOrder; v2 then does Math.min(n, null) === 0
// and draws no tiles at a typical Discovery FOV.
function makeSurvey(survey) {
    const {name, url, maxOrder, frame, imgFormat} = survey || DEFAULT_SURVEY;
    return new HpxImageSurvey(
        url,
        name || url,
        url,
        frame || 'equatorial',
        maxOrder,
        {imgFormat: imgFormat || 'jpg'},
    );
}

function sameValue(first, second) {
    return JSON.stringify(first) === JSON.stringify(second);
}

function packageAssetUrl(filename) {
    const scripts = document.getElementsByTagName('script');
    for (let i = 0; i < scripts.length; i += 1) {
        const src = scripts[i].src || '';
        if (src.indexOf('/aladin_lite_react_component/') !== -1) {
            return `${src.split('/').slice(0, -1).join('/')}/${filename}`;
        }
    }
    return `/_dash-component-suites/aladin_lite_react_component/${filename}`;
}

function loadCss(href) {
    if (document.querySelector(`link[data-aladin-lite-css="1"]`)) {
        return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.setAttribute('data-aladin-lite-css', '1');
    document.head.appendChild(link);
}

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
            if (existing.getAttribute('data-loaded') === '1') {
                resolve();
                return;
            }
            existing.addEventListener('load', () => resolve());
            existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)));
            return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.async = false;
        script.onload = () => {
            script.setAttribute('data-loaded', '1');
            resolve();
        };
        script.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.head.appendChild(script);
    });
}

function loadAladinLite() {
    if (window.A && typeof window.A.aladin === 'function') {
        return Promise.resolve();
    }
    if (!window.__aladinLiteReady) {
        window.__aladinLiteReady = Promise.resolve()
            .then(() => {
                loadCss(packageAssetUrl('aladin.min.css'));
                if (window.jQuery) {
                    return undefined;
                }
                return loadScript(packageAssetUrl('jquery-1.12.4.min.js'));
            })
            .then(() => loadScript(packageAssetUrl('aladin.min.js')))
            .then(() => {
                if (!window.A || typeof window.A.aladin !== 'function') {
                    throw new Error('Aladin Lite v2 did not publish A.aladin');
                }
            });
    }
    return window.__aladinLiteReady;
}

class AladinLiteReactComponent extends Component {
    constructor(props) {
        super(props);
        this.scriptLoaded = this.scriptLoaded.bind(this);
        this.handleStarClick = this.handleStarClick.bind(this);
        this.handleFieldClick = this.handleFieldClick.bind(this);
        this.handleDoubleClick = this.handleDoubleClick.bind(this);
        this.overlays = {}; // one Aladin overlay per colour and line width
        // Kept on the object, not in React state: state is applied later, and props that
        // arrive in between would find no Aladin and never be drawn.
        this.aladin = null;
        this.catalog = null;
        this.selectedSource = null;
    }

    componentDidMount() {
        this._mounted = true;
        loadAladinLite().then(() => {
            if (this._mounted) {
                this.scriptLoaded();
            }
        }).catch((error) => {
            console.error('Aladin Lite failed to start', error);
        });
    }

    componentWillUnmount() {
        this._mounted = false;
    }

    componentDidUpdate(prevProps) {
        if (this.aladin) {
            if (!sameValue(prevProps.survey, this.props.survey)) {
                this.aladin.setImageSurvey(makeSurvey(this.props.survey));
            }
            if (prevProps.target !== this.props.target) {
                this.aladin.gotoObject(this.props.target);
            }
            if (prevProps.fov !== this.props.fov) {
                this.aladin.setFoV(this.props.fov);
            }
            const newStars = !sameValue(prevProps.stars, this.props.stars);
            if (newStars) {
                this.updateCatalog();
            }
            if (!sameValue(prevProps.shapes, this.props.shapes)) {
                this.drawShapes(this.aladin);
            }

            if (newStars || prevProps.selectedStar !== this.props.selectedStar) {
                this.updateSelectedStar();
            }
        }
    }

    scriptLoaded() {
        const {target, fov, survey} = this.props;
        const params = {
            survey: makeSurvey(survey),
            showReticle: true,
            showSimbadPointerControl: false,
            fov: fov,
            target: target,
            log: false,
        };
        let aladin = A.aladin('#aladin-lite-div', params);
        var cat = A.catalog({
                        name: 'Stars',
                        sourceSize: 12,
                        color: 'red',
                        shape: 'square',
                  });

        aladin.addCatalog(cat);
        this.fillCatalog(cat);
        this.drawShapes(aladin);
        cat.onClick = this.handleStarClick;
        aladin.on('click', this.handleFieldClick);

        this.catalog = cat;
        this.aladin = aladin;
        this.updateSelectedStar(); // a star chosen before Aladin was ready
    }

    updateCatalog() {
        const catalog = this.catalog;
        catalog.removeAll();
        this.fillCatalog(catalog);
        catalog.reportChange(); // removeAll alone does not redraw
    }

    fillCatalog(catalog) {
        const stars = this.props.stars || [];
        catalog.addSources(stars.map(star => A.source(star.ra, star.dec, {name: star.name})));
    }

    // Aladin Lite v2 paints all shapes of an overlay in one colour and cannot remove
    // an overlay. So there is one for every colour and line width, emptied and used again.
    drawShapes(aladin) {
        Object.values(this.overlays).forEach(overlay => {
            overlay.removeAll();
            overlay.reportChange();
        });
        (this.props.shapes || []).forEach(shape => {
            const color = shape.color || 'red';
            const lineWidth = shape.lineWidth || 2;
            const key = `${color} ${lineWidth}`;
            if (!this.overlays[key]) {
                this.overlays[key] = A.graphicOverlay({name: `Shapes ${key}`, color, lineWidth});
                aladin.addOverlay(this.overlays[key]);
            }
            const style = {color, lineWidth};
            if (shape.type === 'circle') {
                this.overlays[key].add(A.circle(shape.ra, shape.dec, shape.radius, style));
            } else {
                this.overlays[key].add(A.polyline(shape.points, style));
            }
        });
    }

    updateSelectedStar() {
        const { selectedStar } = this.props;
        if (this.aladin && selectedStar) {
            const sources = this.catalog.sources;
            var selectedSource = sources.find(source => source.data && source.data.name === selectedStar.name);
            if (this.selectedSource) {
                this.selectedSource.deselect();
                this.selectedSource = null;
            }
            if (selectedSource) {
                selectedSource.select();
                this.selectedSource = selectedSource;
            }
        }
    }


    handleFieldClick(event) {
        const { setProps } = this.props;

        if (setProps) {
            setProps({ clickedCoordinates: { ra: event.ra, dec: event.dec } });
        }
    }

    handleDoubleClick(event) {
        const { setProps } = this.props;

        if (setProps) {
            setProps({ doubleClickedCoordinates: { ra: event.ra, dec: event.dec } });
        }
    }


    handleStarClick(object) {
        const { setProps } = this.props;
        if (object && object.ra && object.dec && object.data.name) {
            const ra = object.ra;
            const dec = object.dec;
            const name = object.data.name
            // Aladin deselects the star before it reports a second click on it. The
            // same name does not change selectedStar, so nothing would select it again.
            object.select();
            if (setProps) {
                setProps({ selectedStar: { ra, dec, name } });
            }
        }
    }


    render() {
        const { width, height } = this.props;
        return (
            <div
                id='aladin-lite-div'
                style={{ width: `${width}px`, height: `${height}px` }}
            ></div>
        );
    }
}


AladinLiteReactComponent.defaultProps = {
    width: 500,
    height: 500,
    target: '03 47 00.00 +24 07 00.0',
    stars: [],
    shapes: [],
    survey: null,
    fov: 2,
    selectedStar: null,
    clickedCoordinates: null,
    doubleClickedCoordinates: null,
};

AladinLiteReactComponent.propTypes = {
    /**
     * The ID used to identify this component in Dash callbacks.
     */
    id: PropTypes.string,

    /**
     * Aladin window width
     */
    width: PropTypes.number,

    /**
     * Aladin window height
     */
    height: PropTypes.number,

    /**
     * The target to display.
     */
    target: PropTypes.string,

    /**
     * The FOV of the display.
     */
    fov: PropTypes.number,

    /**
     * list of Marked objects. A new list replaces the old one without a restart of Aladin.
     */
    stars: PropTypes.arrayOf(PropTypes.shape({
        ra: PropTypes.number.isRequired,
        dec: PropTypes.number.isRequired,
        name: PropTypes.string
    })),

    /**
     * Circles and lines drawn over the sky. All positions and the radius are in degrees.
     * A new list replaces the old one.
     */
    shapes: PropTypes.arrayOf(PropTypes.shape({
        /**
         * 'circle' needs ra, dec and radius; 'line' needs points.
         */
        type: PropTypes.oneOf(['circle', 'line']).isRequired,
        ra: PropTypes.number,
        dec: PropTypes.number,
        radius: PropTypes.number,
        /**
         * Two or more [ra, dec] pairs.
         */
        points: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.number)),
        /**
         * CSS colour, 'red' if not given.
         */
        color: PropTypes.string,
        /**
         * Pixels, 2 if not given.
         */
        lineWidth: PropTypes.number,
    })),

    /**
     * Sky image: a HiPS given by its address. Without it DSS coloured of China-VO is shown.
     */
    survey: PropTypes.shape({
        url: PropTypes.string.isRequired,
        /**
         * hips_order in the file "properties" at that address.
         */
        maxOrder: PropTypes.number.isRequired,
        name: PropTypes.string,
        /**
         * 'equatorial' (if not given) or 'galactic'.
         */
        frame: PropTypes.string,
        /**
         * 'jpg' (if not given) or 'png'.
         */
        imgFormat: PropTypes.string,
    }),

    selectedStar: PropTypes.shape({
        ra: PropTypes.number,
        dec: PropTypes.number,
        name: PropTypes.string,
    }),

    clickedCoordinates: PropTypes.shape({
        ra: PropTypes.number.isRequired,
        dec: PropTypes.number.isRequired,
    }),

    doubleClickedCoordinates: PropTypes.shape({
        ra: PropTypes.number.isRequired,
        dec: PropTypes.number.isRequired,
    }),

    setProps: PropTypes.func
};

export default AladinLiteReactComponent;
