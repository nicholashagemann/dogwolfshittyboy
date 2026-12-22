// src/ui/icons.ts
const SHAPES = {
	bite: "M84.79 53.06c-0.94 -7.24 -14.09 -15.21 -20.55 -15.21 -1.27 0 -2.28 0.31 -2.89 0.99 -10.9 12.19 7.11 40.63 7.11 40.63s17.87 -14.39 16.32 -26.41zm64.42 30.26s17.16 -27.09 6.77 -38.68c-0.58 -0.65 -1.54 -0.94 -2.75 -0.94 -6.15 0 -18.68 7.59 -19.57 14.49 -1.48 11.39 15.55 25.13 15.55 25.13zm-26.86 -25.18c-0.89 -6.9 -13.42 -14.49 -19.57 -14.49 -1.21 0 -2.17 0.29 -2.75 0.94 -10.39 11.61 6.77 38.68 6.77 38.68s17.03 -13.69 15.55 -25.13zM29.06 29.45a8.27 8.27 0 0 0 -0.83 0.04c-43.87 4.47 5.69 143.03 20.27 152.24 0 0 -8.49 -75.82 1.4 -122.12 3.62 -17.05 -12 -30.16 -20.84 -30.16zm198.7 0.04a8.23 8.23 0 0 0 -0.83 -0.04c-8.84 0 -24.48 13.1 -20.84 30.16 9.89 46.3 1.4 122.12 1.4 122.12 14.61 -9.21 64.16 -147.77 20.27 -152.24zm-36.01 8.36c-6.46 0 -19.63 7.97 -20.55 15.21 -1.55 11.99 16.33 26.41 16.33 26.41s18.01 -28.44 7.11 -40.63c-0.61 -0.69 -1.62 -0.99 -2.89 -0.99zm-74.15 174.49c-1.02 -5.68 -12.8 -17.68 -12.8 -17.68s-10.27 11.99 -10.16 16.86c0 1.07 -0.58 11.55 1.01 13 1.44 1.32 6.42 2.02 11.31 2.02 4.73 0 9.38 -0.65 10.63 -2.02 1.16 -1.24 0.17 -11.37 0 -12.19zm-30.02 -12.17c-6.03 -10.34 -9.58 -25.5 -11.55 -36.87 -1.55 -8.98 -2.1 -15.59 -2.1 -15.59 -7.56 5.91 -22.15 68.84 1.27 68.84a15.04 15.04 0 0 0 2.48 -0.21c2.31 -0.38 5.23 -2.15 7.51 -4.62 2.97 -3.21 4.73 -7.58 2.39 -11.55zm94.43 -52.46s-0.5 6.02 -1.89 14.37c-1.9 11.48 -5.49 27.37 -11.74 38.1 -1.88 3.23 -1.07 6.71 0.87 9.62 2.31 3.43 6.15 6.07 9.02 6.54 0.82 0.14 1.65 0.21 2.48 0.21 23.46 -0.02 8.84 -62.95 1.28 -68.87zm-20.7 63.85c0.11 -4.88 -10.16 -16.86 -10.16 -16.86s-11.77 11.97 -12.76 17.65c-0.13 0.72 -1.28 10.8 0 12.19 1.28 1.4 5.91 2.02 10.63 2.02 4.89 0 9.87 -0.7 11.31 -2.02 2.19 -2.04 0.98 -12.64 0.99 -13z",
	leg: "M92 24c14 6 18 16 14 32-10 52-30 104-62 160-3 6-12 5-12-3 4-66 18-126 44-180 4-8 9-11 16-9ZM156 24c14 6 18 16 14 32-10 52-30 104-62 160-3 6-12 5-12-3 4-66 18-126 44-180 4-8 9-11 16-9ZM220 24c14 6 18 16 14 32-10 52-30 104-62 160-3 6-12 5-12-3 4-66 18-126 44-180 4-8 9-11 16-9Z",
	body: "M149.21 10.24c-10.72 24.02 -22.09 37.62 -38.56 39.96 -14.07 2 -32.28 -14.54 -52.81 -38 11.68 23.19 15.98 41.79 8.1 46.38 -9.31 5.43 -27.97 -0.97 -55.6 -12.57v5.31c19.01 12.06 36.52 23.84 33.25 28.22 -2.87 3.84 -15.96 3.18 -33.25 0.84v13.69c25.01 12.63 38.56 25.59 38.56 37.72 0 10.44 -20.84 31.74 -38.56 48.62v8.1c15.99 -5.24 35.6 -7.27 42.19 4.47 6.72 11.98 2.21 28.94 -6.43 53.65h14.81c15.69 -21.19 30.61 -38.19 38.56 -37.44 5.63 0.53 3 17.83 -0.84 37.44h4.47c13.97 -38.82 31.18 -62.62 56.72 -61.75 22.41 0.77 43.67 23.32 67.06 39.4 -12.23 -14.96 -34.75 -36.27 -29.9 -40.23 5.1 -4.18 26.98 3.46 49.74 11.74v-7.26c-14.93 -10.18 -28.66 -19.97 -25.15 -23.47 3.16 -3.15 12.79 -3.66 25.15 -2.79v-14.53c-26.83 -10.7 -42.64 -20.68 -47.5 -36.6 -3.99 -13.07 8.05 -30.46 30.74 -51.41 -23.7 12.99 -41.15 21.81 -48.06 9.5 -6.21 -11.05 0.74 -31.78 11.73 -58.95H185.82c-8.76 13.87 -16.23 24.4 -19 21.79 -2.41 -2.27 -2.44 -10.43 -1.4 -21.79h-16.21l0 0zm3.63 16.03c-2.76 21.22 -8.36 47.8 -4.92 51.03 2.58 2.42 13.11 -17.18 21.23 -29.65 -9.17 23.12 -17.99 40.52 -13.54 48.44 3.52 6.26 12.44 1.85 24.49 -4.76 -11.54 10.66 -17.74 19.49 -15.71 26.14 4.03 13.2 22.9 18.37 56.61 30.18 -17.31 -2.24 -41.14 -6.75 -45.14 -2.76 -2.68 2.68 14.09 12.64 23.69 19.54 -14.5 -5.07 -32.79 -12.68 -36.2 -9.88 -2.47 2.02 8.98 12.85 15.2 20.46 -11.9 -8.18 -22.79 -19.62 -34.19 -20 -16.76 -0.57 -26.36 19.57 -34.64 50.34 2.18 -14.61 8.73 -37.49 4.02 -37.93 -6.67 -0.63 -22.8 23.17 -34.86 40.92 8.42 -25.52 16.08 -40.06 10.95 -49.19 -4.63 -8.24 -21.98 -3.23 -29.5 1.15 8.86 -8.36 27.62 -25.17 27.62 -32.25 0 -10.3 -18.59 -21.9 -52.88 -31.66 20.61 3.25 47.18 9.21 50.29 5.06 2.42 -3.25 -17.56 -14.53 -29.72 -22.53 21.41 9.18 34.98 15.39 41.04 11.85 4.01 -2.34 1.78 -11.77 -4.17 -23.57 10.44 11.94 19.8 20.34 26.96 19.32 15.1 -2.14 21.62 -22.12 33.38 -60.24z",
	call: "M127.78 11.05c-63.4 0 -114.8 51.39 -114.8 114.8 0 12.7 2.07 24.92 5.88 36.34 20.08 -12.1 38.01 -20.58 53.78 -26.01 -17.88 2.81 -33.2 11.83 -54.92 2 15.78 -13.88 43.84 -32.92 69.27 -35.83 13.29 -10.81 34.06 -21.98 44.83 -18.64 15.25 -13.44 33.99 -30.55 54.06 -42.87 5.33 8.08 8.56 17.97 6.28 28.94 -40.18 10.1 -30.85 74.46 6.73 33.72 3.17 6.53 4.71 13.33 4.55 20.72 -16.34 16.92 -33.48 31.51 -50.97 43.95 0.23 12 -2.8 26.46 -9.5 42.41 -2.82 6.71 -3.66 18.2 11.44 26.99 50.57 -12.01 88.19 -57.46 88.19 -111.7 0 -63.4 -51.41 -114.8 -114.81 -114.8zm1.66 82.19c-8.92 1.11 -16.4 4.52 -22.92 9.48 6.04 -0.02 12.81 1.44 18.75 3.08 3.1 -3.35 5.12 -9.26 4.17 -12.56z",
	sound: "M160,32.25V223.69a8.29,8.29,0,0,1-3.91,7.18,8,8,0,0,1-9-.56l-65.57-51A4,4,0,0,1,80,176.16V79.84a4,4,0,0,1,1.55-3.15l65.57-51a8,8,0,0,1,10,.16A8.27,8.27,0,0,1,160,32.25ZM60,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H60a4,4,0,0,0,4-4V84A4,4,0,0,0,60,80Zm126.77,20.84a8,8,0,0,0-.72,11.3,24,24,0,0,1,0,31.72,8,8,0,1,0,12,10.58,40,40,0,0,0,0-52.88A8,8,0,0,0,186.74,100.84Zm40.89-26.17a8,8,0,1,0-11.92,10.66,64,64,0,0,1,0,85.34,8,8,0,1,0,11.92,10.66,80,80,0,0,0,0-106.66Z",
	special: "M240,128a15.79,15.79,0,0,1-10.5,15l-63.44,23.07L143,229.5a16,16,0,0,1-30,0L89.94,166.06,26.5,143a16,16,0,0,1,0-30L89.94,89.94,113,26.5a16,16,0,0,1,30,0l23.07,63.44L229.5,113A15.79,15.79,0,0,1,240,128Z",
	guard: "M224,56v56c0,52.72-25.52,84.67-46.93,102.19-23.06,18.86-46,25.27-47,25.53a8,8,0,0,1-4.2,0c-1-.26-23.91-6.67-47-25.53C57.52,196.67,32,164.72,32,112V56A16,16,0,0,1,48,40H208A16,16,0,0,1,224,56Z",
	paw: "M240,108a28,28,0,1,1-28-28A28,28,0,0,1,240,108ZM72,108a28,28,0,1,0-28,28A28,28,0,0,0,72,108ZM92,88A28,28,0,1,0,64,60,28,28,0,0,0,92,88Zm72,0a28,28,0,1,0-28-28A28,28,0,0,0,164,88Zm23.12,60.86a35.3,35.3,0,0,1-16.87-21.14,44,44,0,0,0-84.5,0A35.25,35.25,0,0,1,69,148.82,40,40,0,0,0,88,224a39.48,39.48,0,0,0,15.52-3.13,64.09,64.09,0,0,1,48.87,0,40,40,0,0,0,34.73-72Z",
	stand: "M22.95 11.81v4.67c0 51.34 5.25 102.54 20.56 144.08 15.32 41.53 41.18 73.71 81.88 84.89l1.11 0.31 1.11 -0.25C172.25 236 198.43 203.7 212.8 161.74c14.36 -41.96 17.63 -93.89 17.63 -145.25v-4.67H22.95zM32.36 21.16H221.03c-0.21 49.4 -3.75 98.67 -17.06 137.56 -13.6 39.74 -36.69 68.32 -77.19 77.39 -36.64 -10.51 -59.96 -39.35 -74.5 -78.78 -14.24 -38.61 -19.6 -87.06 -19.92 -136.17zm9.4 9.38c0.4 42.07 6.24 86.41 19.66 122.41 3.91 10.5 8.44 20.25 13.63 29.03l22.92 -19.22 -20.37 -37.53 -2.73 -5.03 5.49 -1.67s19.43 -5.89 30.2 -9.12l10.22 -3.62 -47.42 -75.23H41.77zm80.13 0l22.89 45.75 66.2 -21.58c0.35 -8.1 0.53 -16.18 0.58 -24.17H121.89zm88.58 34.17L149.02 84.74l12.45 24.89 12.94 24.36 26.64 -0.92c5.12 -21.42 8.02 -44.83 9.42 -68.36zM155.45 118.24l-15.37 5.19 33.63 72.59c8.91 -11.6 15.87 -25.8 21.31 -41.84 1.29 -3.8 2.48 -7.69 3.6 -11.67l-26.81 0.92 -2.92 0.11 -1.37 -2.58 -12.05 -22.72zm-49.61 2.34c-6.57 1.99 -13.67 4.13 -17.31 5.24L108 161.64l1.81 3.36 -2.92 2.45 -26.78 22.45c12.34 17.95 27.94 30.91 47.33 36.56 15.17 -3.45 27.68 -10.75 38.02 -21.03L105.85 120.58z",
	helix: "M200,204.5V232a8,8,0,0,1-16,0V204.5a63.67,63.67,0,0,0-35.38-57.25l-48.4-24.19A79.58,79.58,0,0,1,56,51.5V24a8,8,0,0,1,16,0V51.5a63.67,63.67,0,0,0,35.38,57.25l48.4,24.19A79.58,79.58,0,0,1,200,204.5ZM163.18,192H83.91a8,8,0,0,1-8-8.53A8.18,8.18,0,0,1,84.18,176H149.7a4,4,0,0,0,2.75-6.9,48.24,48.24,0,0,0-11-7.53L94.8,138.23a4,4,0,0,0-4.08.3A79.51,79.51,0,0,0,56,204.5v27.23A8.17,8.17,0,0,0,63.47,240,8,8,0,0,0,72,232V216h92a4,4,0,0,0,4-4v-7.5a48.76,48.76,0,0,0-.9-9.32A4,4,0,0,0,163.18,192ZM191.47,16A8.17,8.17,0,0,0,184,24.27V40H92a4,4,0,0,0-4,4v7.5a48.76,48.76,0,0,0,.9,9.32A4,4,0,0,0,92.82,64h79a8.18,8.18,0,0,1,8.25,7.47,8,8,0,0,1-8,8.53H106.3a4,4,0,0,0-2.75,6.9,48.24,48.24,0,0,0,11,7.53l46.67,23.34a4,4,0,0,0,4.08-.3A79.51,79.51,0,0,0,200,51.5V24A8,8,0,0,0,191.47,16Z",
	eye: "M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z",
	lock: "M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80Zm-80,84a12,12,0,1,1,12-12A12,12,0,0,1,128,164Zm32-84H96V56a32,32,0,0,1,64,0Z",
	play: "M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z",
	back: "M224,128a8,8,0,0,1-8,8H120v64a8,8,0,0,1-13.66,5.66l-72-72a8,8,0,0,1,0-11.32l72-72A8,8,0,0,1,120,56v64h96A8,8,0,0,1,224,128Z",
	skip: "M256,128a15.76,15.76,0,0,1-7.33,13.34L160.48,197.5A15.91,15.91,0,0,1,136,184.16v-37.3L56.48,197.5A15.91,15.91,0,0,1,32,184.16V71.84A15.91,15.91,0,0,1,56.48,58.5L136,109.14V71.84A15.91,15.91,0,0,1,160.48,58.5l88.19,56.16A15.76,15.76,0,0,1,256,128Z",
	bone: "M231.12,107.72a35.91,35.91,0,0,1-46.19,6.8.14.14,0,0,0-.1,0l-70.35,70.36s0,0,0,.08a36,36,0,1,1-66.37,22.92,36,36,0,1,1,22.92-66.37.14.14,0,0,0,.1,0l70.35-70.36s0,0,0-.08a36,36,0,1,1,66.37-22.92,36,36,0,0,1,23.27,59.57Z",
	woods: "M128,187.85a72.44,72.44,0,0,0,8,4.62V232a8,8,0,0,1-16,0V192.47A72.44,72.44,0,0,0,128,187.85ZM198.1,62.59a76,76,0,0,0-140.2,0A71.71,71.71,0,0,0,16,127.8C15.9,166,48,199,86.14,200A72.22,72.22,0,0,0,120,192.47V156.94L76.42,135.16a8,8,0,1,1,7.16-14.32L120,139.06V88a8,8,0,0,1,16,0v27.06l36.42-18.22a8,8,0,1,1,7.16,14.32L136,132.94v59.53A72.17,72.17,0,0,0,168,200l1.82,0C208,199,240.11,166,240,127.8A71.71,71.71,0,0,0,198.1,62.59Z",
	mountains: "M254.88,195.92l-54.56-92.08A15.87,15.87,0,0,0,186.55,96h0a15.85,15.85,0,0,0-13.76,7.84l-15.64,26.39a4,4,0,0,0,0,4.07l26.8,45.47a8.13,8.13,0,0,1-1.89,10.55,8,8,0,0,1-11.8-2.26L101.79,71.88a16,16,0,0,0-27.58,0L1.11,195.94a8,8,0,0,0,1,9.52A8.23,8.23,0,0,0,8.23,208H247.77a8.29,8.29,0,0,0,6.09-2.55A8,8,0,0,0,254.88,195.92ZM64.43,120,88,80l23.57,40ZM140,52a24,24,0,1,1,24,24A24,24,0,0,1,140,52Z",
	jungle: "M223.45,40.07a8,8,0,0,0-7.52-7.52C139.8,28.08,78.82,51,52.82,94a87.09,87.09,0,0,0-12.76,49A101.72,101.72,0,0,0,46.7,175.2a4,4,0,0,0,6.61,1.43l85-86.3a8,8,0,0,1,11.32,11.32L56.74,195.94,42.55,210.13a8.2,8.2,0,0,0-.6,11.1,8,8,0,0,0,11.71.43l16.79-16.79c14.14,6.84,28.41,10.57,42.56,11.07q1.67.06,3.33.06A86.93,86.93,0,0,0,162,203.18C205,177.18,227.93,116.21,223.45,40.07Z",
	savanna: "M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm8,24a64,64,0,1,0,64,64A64.07,64.07,0,0,0,128,64ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z",
	tundra: "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm42.37,119.22,18.94-6.76a8,8,0,1,1,5.38,15.08l-15.48,5.52,4.52,16.87a8,8,0,0,1-5.66,9.8A8.23,8.23,0,0,1,176,184a8,8,0,0,1-7.73-5.93l-5.57-20.8L136,141.86v30.83l13.66,13.65a8,8,0,0,1-11.32,11.32L128,187.31l-10.34,10.35a8,8,0,0,1-11.32-11.32L120,172.69V141.86L93.3,157.27l-5.57,20.8A8,8,0,0,1,80,184a8.23,8.23,0,0,1-2.07-.27,8,8,0,0,1-5.66-9.8l4.52-16.87-15.48-5.52a8,8,0,0,1,5.38-15.08l18.94,6.76L112,128,85.63,112.78l-18.94,6.76A8.18,8.18,0,0,1,64,120a8,8,0,0,1-2.69-15.54l15.48-5.52L72.27,82.07a8,8,0,0,1,15.46-4.14l5.57,20.8L120,114.14V83.31L106.34,69.66a8,8,0,0,1,11.32-11.32L128,68.69l10.34-10.35a8,8,0,0,1,11.32,11.32L136,83.31v30.83l26.7-15.41,5.57-20.8a8,8,0,0,1,15.46,4.14l-4.52,16.87,15.48,5.52A8,8,0,0,1,192,120a8.18,8.18,0,0,1-2.69-.46l-18.94-6.76L144,128Z",
	delta: "M174,47.75a254.19,254.19,0,0,0-41.45-38.3,8,8,0,0,0-9.18,0A254.19,254.19,0,0,0,82,47.75C54.51,79.32,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.49,79.32,174,47.75Zm9.85,105.59a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z",
	compare: "M232,80.18v95.64a16,16,0,0,1-8.32,14l-88,48.17a15.88,15.88,0,0,1-15.36,0l-88-48.17a16,16,0,0,1-8.32-14V80.18a16,16,0,0,1,8.32-14l88-48.17a15.88,15.88,0,0,1,15.36,0l88,48.17A16,16,0,0,1,232,80.18Z",
	trophy: "M232,64H208V48a8,8,0,0,0-8-8H56a8,8,0,0,0-8,8V64H24A16,16,0,0,0,8,80V96a40,40,0,0,0,40,40h3.65A80.13,80.13,0,0,0,120,191.61V216H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16H136V191.58c31.94-3.23,58.44-25.64,68.08-55.58H208a40,40,0,0,0,40-40V80A16,16,0,0,0,232,64ZM48,120A24,24,0,0,1,24,96V80H48v32q0,4,.39,8ZM232,96a24,24,0,0,1-24,24h-.5a81.81,81.81,0,0,0,.5-8.9V80h24Z",
	again: "M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L60.63,81.29l17,17A8,8,0,0,1,72,112H24a8,8,0,0,1-8-8V56A8,8,0,0,1,29.66,50.3L49.31,70,60.25,60A96,96,0,0,1,224,128Z",
	pencil: "M176,32L224,80L200,104L152,56ZM140,68L188,116L88,216L28,228L40,168Z",
	bin: "M48,56H96V40a16,16,0,0,1,16-16h32a16,16,0,0,1,16,16V56h48V76H196V212a16,16,0,0,1-16,16H76a16,16,0,0,1-16-16V76H48ZM114,42V56H142V42ZM96,100V192H112V100ZM144,100V192H160V100Z",
	gear: "M110,52L111,21L145,21L146,52L169,61L191,41L215,65L195,87L204,110L235,111L235,145L204,146L195,169L215,191L191,215L169,195L146,204L145,235L111,235L110,204L87,195L65,215L41,191L61,169L52,146L21,145L21,111L52,110L61,87L41,65L65,41L87,61ZM128,92A36,36,0,1,0,128,164A36,36,0,1,0,128,92Z",
	skull: "M128,16C64,16,27,60,27,113c0,33,16,58,39,71v33a22,22,0,0,0,22,22h80a22,22,0,0,0,22-22v-33c23-13,39-38,39-71C229,60,192,16,128,16ZM87,92a29,29,0,1,1,0,58a29,29,0,0,1,0-58ZM169,92a29,29,0,1,1,0,58a29,29,0,0,1,0-58ZM128,155l15,28h-30Z"
};
// src/ui/pen.ts
const FACES = {
	plain: "400",
	bold: "600",
	angry: "italic 800"
};
Object.values(FACES).map((face) => `${face} 10px rubik`);
const ALIGN = {
	left: "left",
	middle: "center",
	right: "right"
};
const LETTER = 8.2;
const HALF = LETTER * .35;
const FACE$1 = "rubik, system-ui, sans-serif";
const TITLE = "dogwolfshittyboy";
const spoken = (words) => words === TITLE ? words : words.replace(/^[^a-zA-Z0-9]*[a-z]/, (start) => start.toUpperCase());
const linesIn = (words, room, width) => {
	const each = words.split(" ");
	if (width(words) <= room || each.length === 1) return [words];
	const [best] = each.slice(1).map((_, i) => [each.slice(0, i + 1).join(" "), each.slice(i + 1).join(" ")]).toSorted((a, b) => Math.max(...a.map(width)) - Math.max(...b.map(width)));
	return best === void 0 ? [words] : [...best];
};
const PATHS = /* @__PURE__ */ new Map();
const pathOf = (name) => {
	const path = PATHS.get(name) ?? new Path2D(SHAPES[name]);
	PATHS.set(name, path);
	return path;
};
var Pen = class {
	context;
	canvas;
	w;
	h;
	constructor(canvas, w, h) {
		const context = canvas.getContext("2d");
		if (context === null) throw new Error("this browser cannot draw");
		this.canvas = canvas;
		this.context = context;
		this.w = w;
		this.h = h;
	}
	fit(dots) {
		this.canvas.width = Math.round(this.w * dots);
		this.canvas.height = Math.round(this.h * dots);
		this.context.setTransform(this.canvas.width / this.w, 0, 0, this.canvas.height / this.h, 0, 0);
	}
	clear() {
		this.context.clearRect(0, 0, this.w, this.h);
	}
	rect(x, y, w, h, colour) {
		this.context.fillStyle = colour;
		this.context.fillRect(x, y, w, h);
	}
	slab([x, y, w, h], colour, round) {
		const { context } = this;
		context.fillStyle = colour;
		context.beginPath();
		context.roundRect(x, y, Math.max(0, w), h, Math.min(round, Math.max(0, w) / 2, h / 2));
		context.fill();
	}
	ring([x, y, w, h], colour, round, thick) {
		const { context } = this;
		Object.assign(context, {
			strokeStyle: colour,
			lineWidth: thick
		});
		context.beginPath();
		context.roundRect(x, y, w, h, round);
		context.stroke();
	}
	tip(x, y, size, colour) {
		const { context } = this;
		context.fillStyle = colour;
		context.beginPath();
		context.moveTo(x - size, y);
		context.lineTo(x + size, y);
		context.lineTo(x, y + size);
		context.fill();
	}
	inside([x, y, w, h], round, does) {
		const { context } = this;
		context.save();
		context.beginPath();
		context.roundRect(x, y, w, h, round);
		context.clip();
		does();
		context.restore();
	}
	picture(image, [x, y, w, h]) {
		this.context.imageSmoothingEnabled = false;
		this.context.drawImage(image, x, y, w, h);
	}
	icon(name, x, y, colour, size = 13) {
		const { context } = this;
		context.save();
		context.translate(x, y);
		context.scale(size / 256, size / 256);
		context.fillStyle = colour;
		context.fill(pathOf(name));
		context.restore();
	}
	width(words, { size = 1, face = "plain", raw = false } = {}) {
		this.context.font = `${FACES[face]} ${LETTER * size}px ${FACE$1}`;
		return this.context.measureText(raw ? words : spoken(words)).width;
	}
	text(words, x, y, colour, { size = 1, align = "left", edge, room = 1e400, face = "plain", raw = false } = {}) {
		const { context } = this;
		const fits = size * Math.min(1, room / Math.max(1, this.width(words, {
			size,
			face,
			raw
		})));
		const said = raw ? words : spoken(words);
		context.font = `${FACES[face]} ${LETTER * fits}px ${FACE$1}`;
		context.textAlign = ALIGN[align];
		const base = y + 3.5 * size + HALF * fits;
		if (edge !== void 0) {
			Object.assign(context, {
				strokeStyle: edge,
				lineWidth: 2 + size * .6,
				lineJoin: "round"
			});
			context.strokeText(said, x, base);
		}
		context.fillStyle = colour;
		context.fillText(said, x, base);
	}
};
// src/rules/balance.ts
const RULES = {
	hit: .2,
	base: 5,
	chargeBase: .5,
	chargeStep: .15,
	full: 6,
	start: 3,
	specialCharge: 3,
	ripe: {
		bleed: 5,
		poison: 5,
		stun: 6,
		blind: 5,
		fear: 5,
		rage: 3
	},
	level: .1,
	kills: [
		1,
		3,
		6,
		10,
		15
	],
	aimed: .6,
	part: 2,
	broken: .5,
	focusGuard: 1,
	through: .5,
	fortress: 5,
	counter: 1,
	tired: .5,
	focus: 3,
	focusCharge: 2,
	lastsFor: {
		bleed: 3,
		poison: 3,
		stun: 1,
		blind: 2,
		fear: 3,
		rage: 3
	},
	bleed: .045,
	poison: .023,
	rage: 1.35,
	thorns: .04,
	aimChance: .93,
	aimStep: .07,
	resize: .5,
	hump: .08,
	tough: {
		player: 1,
		prey: .5,
		boss: .8
	},
	mutants: {
		prey: 1,
		boss: 2
	},
	fierce: {
		player: 1,
		prey: .7,
		boss: .8
	},
	shift: 3,
	ambush: .5,
	grit: .25,
	dazzle: .25,
	slip: .38,
	trust: 3,
	phantom: 1.8,
	stripes: .18,
	zen: .03,
	boneMeal: .15,
	blood: .04,
	sap: .03,
	tall: .55,
	stilts: .4,
	hide: 1.2,
	hog: .05,
	herd: .12,
	ring: .75,
	rude: 1.2,
	ego: .6,
	humbled: .3,
	prodigy: 3,
	fury: 1.7,
	reaper: .2,
	deep: 1,
	zigzag: 1,
	sneak: 3,
	lick: .35,
	stalk: 2,
	feast: 3,
	body: 3,
	bossDna: 3,
	heal: {
		cost: 1,
		amount: .5
	},
	mutate: [
		6,
		12,
		19,
		27,
		36,
		45
	],
	feint: .25
};
// src/rules/moves.ts
const PARTS = [
	"head",
	"body",
	"legs",
	"tail"
];
[...PARTS];
const MOVES$1 = [
	"bite",
	"leg",
	"body",
	"call",
	"special",
	"guard"
];
const STATUSES = [
	"bleed",
	"poison",
	"stun",
	"blind",
	"fear",
	"rage"
];
const PLAIN$1 = {
	haste: 0,
	stance: "open",
	sure: 0,
	breach: 0,
	raw: 0,
	maim: 0,
	opening: 0,
	healthy: 0,
	finish: 0,
	surge: 0,
	drain: 0,
	sap: {},
	lift: {}
};
const complete = (move) => ({
	...PLAIN$1,
	...move
});
const CALLS = {
	howl: {
		name: "howl",
		power: 0,
		part: "head",
		lift: { attack: 2 }
	},
	growl: {
		name: "growl",
		power: 0,
		part: "head",
		sap: { attack: -2 }
	},
	glare: {
		name: "glare",
		power: 0,
		part: "head",
		sap: {
			dodge: -2,
			speed: -2
		}
	},
	roar: {
		name: "roar",
		power: 0,
		part: "head",
		sap: { defense: -2 }
	}
};
const GUARD = {
	name: "guard",
	power: 0,
	part: "body",
	haste: 2,
	stance: "covered"
};
const BASICS = {
	bite: {
		power: 1,
		part: "head"
	},
	claw: {
		power: .9,
		part: "legs",
		opening: .5
	},
	kick: {
		power: .95,
		part: "legs",
		maim: .5
	},
	stomp: {
		power: .9,
		part: "legs",
		raw: .4
	},
	punch: {
		power: .95,
		part: "legs",
		finish: .4
	},
	body: {
		power: .8,
		part: "body",
		drain: 1
	}
};
const TELLS = {
	bite: "head low, jaws parted",
	leg: "one foot lifted",
	body: "crouched, head tucked",
	call: "head thrown back",
	special: "reared, tail up",
	guard: "leaning away"
};
const LADDERS = {
	bite: [
		"nip",
		"bite",
		"snap",
		"clamp",
		"crunch",
		"death grip"
	],
	claw: [
		"scratch",
		"swipe",
		"slash",
		"gash",
		"rend",
		"shred"
	],
	kick: [
		"kick",
		"buck",
		"hoof smash",
		"rib breaker",
		"jawbreaker",
		"stampede kick"
	],
	stomp: [
		"stomp",
		"crush",
		"trample",
		"flatten",
		"quake",
		"earthshaker"
	],
	punch: [
		"jab",
		"punch",
		"hook",
		"uppercut",
		"haymaker",
		"knockout"
	],
	body: [
		"shove",
		"bump",
		"tackle",
		"slam",
		"body check",
		"bulldoze"
	]
};
const MUTATIONS = {
	venom: {
		name: "venom fangs",
		text: "bite poisons",
		part: "head",
		inflict: { bite: "poison" }
	},
	saw: {
		name: "saw teeth",
		text: "bite bleeds",
		part: "head",
		inflict: { bite: "bleed" }
	},
	dread: {
		name: "dread throat",
		text: "call frightens",
		part: "head",
		inflict: { call: "fear" }
	},
	spines: {
		name: "spines",
		text: "thorny to touch",
		part: "body",
		perks: { thorns: 1 }
	},
	plates: {
		name: "plates",
		text: "more defense",
		part: "body",
		stats: { defense: 1.5 }
	},
	glow: {
		name: "flash organs",
		text: "call blinds",
		part: "body",
		inflict: { call: "blind" }
	},
	shock: {
		name: "shock pads",
		text: "leg attack stuns, less speed",
		part: "legs",
		inflict: { leg: "stun" },
		stats: { speed: -.5 }
	},
	tendons: {
		name: "spring tendons",
		text: "more speed",
		part: "legs",
		stats: { speed: 2.5 }
	},
	adrenal: {
		name: "adrenal glands",
		text: "strong when hurt",
		part: "legs",
		perks: { grit: .7 }
	},
	stinger: {
		name: "stinger",
		text: "slam poisons",
		part: "tail",
		inflict: { body: "poison" }
	},
	club: {
		name: "club tail",
		text: "slam stuns, less speed",
		part: "tail",
		inflict: { body: "stun" },
		stats: { speed: -.5 }
	},
	whip: {
		name: "whip tail",
		text: "more dodge",
		part: "tail",
		stats: { dodge: 3.5 }
	},
	third: {
		name: "third eye",
		text: "no boss can feint",
		part: "senses",
		perks: { "sees through": 1 },
		stats: { senses: 1 }
	},
	echo: {
		name: "echolocation",
		text: "cannot be blinded",
		part: "senses",
		perks: { "no blind": 1 },
		stats: { senses: 1 }
	},
	hound: {
		name: "bloodhound",
		text: "rarely misses",
		part: "senses",
		stats: { senses: 2.5 }
	},
	skin: {
		name: "loose skin",
		text: "slips out of bites",
		part: "reflexes",
		perks: { "slip bite": 1 }
	},
	trigger: {
		name: "hair trigger",
		text: "hops over leg attacks",
		part: "reflexes",
		perks: { "slip leg": 1.4 }
	},
	ragdoll: {
		name: "ragdoll",
		text: "rolls with slams",
		part: "reflexes",
		perks: { "slip body": 1.2 }
	}
};
const mutation = (id) => MUTATIONS[id];
// src/rules/secrets.ts
const SECRETS = {
	dogwolf: {
		name: "dogwolf",
		text: "every move starts at level 3 and levels up twice as fast",
		pair: ["dog", "wolf"],
		perks: { "quick study": 1 }
	},
	stink: {
		name: "stink bomb",
		text: "biting or clawing it blinds",
		pair: ["skunk", "porcupine"],
		perks: { stinks: 1 }
	},
	blur: {
		name: "blur",
		text: "every third turn it moves twice",
		pair: ["hare", "cheetah"],
		perks: { blur: 1 }
	},
	undying: {
		name: "undying",
		text: "two last stands",
		pair: ["opossum", "wolverine"],
		perks: { undying: 1 }
	},
	phantom: {
		name: "phantom stripes",
		text: "harder to hit, and after a dodge the next blow cannot miss and hits harder",
		pair: ["zebra", "tiger"],
		perks: { phantom: 1 }
	},
	zen: {
		name: "zen",
		text: "guarding a real hit heals it",
		pair: ["capybara", "camel"],
		perks: { zen: 1 }
	},
	fortress: {
		name: "fortress",
		text: "its guard never runs low, but it always goes last",
		pair: ["armadillo", "mammoth"],
		perks: {
			tireless: 1,
			ponderous: 1
		}
	},
	ghost: {
		name: "ghost saber",
		text: "every bite bleeds, and the wounds run deep",
		pair: ["snowleopard", "smilodon"],
		perks: { "ghost saber": 1 }
	},
	bone: {
		name: "bone eater",
		text: "heals when it breaks a part",
		pair: ["hyena", "daeodon"],
		perks: { "bone eater": 1 }
	},
	eyes: {
		name: "dead eye",
		text: "aimed blows lose nothing",
		pair: ["lynx", "cougar"],
		perks: { "true aim": 1 }
	},
	minotaur: {
		name: "minotaur",
		text: "pays health, not focus, for a full charge that hits harder and never misses",
		pair: ["bull", "gigantopithecus"],
		perks: { "blood focus": 1 }
	},
	reaper: {
		name: "reaper",
		text: "full charge smashes guards and hits harder",
		pair: ["anteater", "megatherium"],
		perks: { reaper: 1 }
	},
	evergreen: {
		name: "evergreen",
		text: "every third turn, broken parts grow back and it heals a little",
		pair: ["irishelk", "moose"],
		perks: { evergreen: 1 }
	},
	juggernaut: {
		name: "juggernaut",
		text: "broken parts never stop or weaken it, and nothing stuns it",
		pair: ["elephant", "rhino"],
		perks: {
			unstoppable: 1,
			"no stun": 1
		}
	},
	devil: {
		name: "devil horns",
		text: "the enemy starts every fight scared",
		pair: ["goat", "sable"],
		perks: { "devil horns": 1 }
	},
	ego: {
		name: "big ego",
		text: "hits harder until it is badly hurt",
		pair: ["cat", "lion"],
		perks: { "big ego": 1 }
	},
	headbanger: {
		name: "headbanger",
		text: "the first hit it guards each fight loads a blow that stuns",
		pair: ["bighorn", "muskox"],
		perks: { headbanger: 1 }
	},
	highhorse: {
		name: "high horse",
		text: "too tall: kicks land harder, and until its legs break, head attacks often miss and its head is safe",
		pair: ["horse", "giraffe"],
		perks: { "high horse": 1 }
	},
	loudmouth: {
		name: "loudmouth",
		text: "its calls are twice as strong",
		pair: ["gorilla", "hippo"],
		perks: { loudmouth: 1 }
	},
	ninetails: {
		name: "nine tails",
		text: "every clean hit steals a charge",
		pair: ["arcticfox", "spidermonkey"],
		perks: { "nine tails": 1 }
	},
	unbreakable: {
		name: "unbreakable",
		text: "its parts cannot break, and its hide is thicker",
		pair: ["honeybadger", "wombat"],
		perks: {
			"firm head": 1,
			"firm legs": 1,
			"firm tail": 1,
			"thick hide": 1
		}
	},
	hogzilla: {
		name: "hogzilla",
		text: "grows every time it feasts",
		pair: ["pig", "polarbear"],
		perks: { hogzilla: 1 }
	},
	awakening: {
		name: "rude awakening",
		text: "once a fight, at half health, every move charges fully, and its next hit lands harder and cannot miss",
		pair: ["grizzly", "buffalo"],
		perks: { "rude awakening": 1 }
	},
	stampede: {
		name: "stampede",
		text: "each attack in a row hits harder",
		pair: ["bison", "boar"],
		perks: { stampede: 1 }
	}
};
const secret = (id) => SECRETS[id];
const SECRET_IDS = [
	"dogwolf",
	"stink",
	"blur",
	"undying",
	"phantom",
	"zen",
	"fortress",
	"ghost",
	"bone",
	"eyes",
	"minotaur",
	"reaper",
	"evergreen",
	"juggernaut",
	"devil",
	"ego",
	"headbanger",
	"highhorse",
	"loudmouth",
	"ninetails",
	"unbreakable",
	"hogzilla",
	"awakening",
	"stampede"
];
const secretBetween = (a, b) => SECRET_IDS.find((id) => a !== b && secret(id).pair.includes(a) && secret(id).pair.includes(b)) ?? null;
// src/rules/species.ts
const STATS = [
	"health",
	"attack",
	"defense",
	"speed",
	"dodge",
	"senses"
];
const animal = (name, digits, size, [legs, call], special) => {
	const at = (i) => Number(digits[i]);
	return {
		name,
		size,
		legs,
		call,
		special,
		stats: {
			health: at(0),
			attack: at(1),
			defense: at(2),
			speed: at(3),
			dodge: at(4),
			senses: at(5)
		}
	};
};
const move = (name, text, knobs) => ({
	kind: "move",
	text,
	move: {
		name,
		...knobs
	}
});
const trait = (name, text, perks) => ({
	kind: "trait",
	name,
	text,
	perks
});
const SPECIES = {
	dog: animal("dog", "322323", 2, ["claw", "growl"], trait("good boy", "refills its focus every fight", { "good boy": 1 })),
	cat: animal("cat", "121344", 1, ["claw", "glare"], trait("sure-footed", "cannot be stunned", { "no stun": 1 })),
	horse: animal("horse", "322512", 4, ["kick", "glare"], trait("bolt", "flees without a parting hit", { bolt: 1 })),
	bull: animal("longhorn", "443211", 4, ["stomp", "growl"], move("hook 'em", "hits, then flies into a rage", {
		power: .9,
		part: "body",
		self: "rage"
	})),
	goat: animal("goat", "233322", 2, ["kick", "glare"], trait("eats anything", "more DNA from every feast", { feast: 1 })),
	pig: animal("pig", "423213", 3, ["kick", "growl"], trait("tough gut", "licking wounds heals more", { lick: .15 })),
	wolf: animal("wolf", "332424", 2, ["claw", "howl"], move("hamstring", "cripples a part and slows", {
		power: .9,
		part: "head",
		maim: 1,
		sap: { speed: -1 }
	})),
	moose: animal("moose", "543312", 5, ["kick", "growl"], move("antler charge", "huge, but goes last", {
		power: 1.5,
		part: "head",
		haste: -1
	})),
	skunk: animal("skunk", "223245", 1, ["claw", "glare"], move("spray", "blinds, never misses", {
		power: .6,
		part: "tail",
		sure: 1,
		inflict: "blind"
	})),
	porcupine: animal("porcupine", "325224", 1, ["claw", "glare"], trait("quills", "thorny to touch", { thorns: 1.5 })),
	boar: animal("boar", "434313", 3, ["kick", "growl"], move("tusk rip", "far worse on a hurt part", {
		power: .9,
		part: "head",
		opening: 1
	})),
	opossum: animal("opossum", "323325", 1, ["claw", "glare"], trait("play dead", "drops at death, then strikes from nowhere", { possum: 1 })),
	irishelk: animal("Irish elk", "336322", 5, ["kick", "roar"], move("great antlers", "also hurts the legs", {
		power: .95,
		part: "head",
		splash: "legs"
	})),
	smilodon: animal("sabertooth", "262432", 4, ["claw", "roar"], move("saber stab", "bleeds", {
		power: 1.2,
		part: "head",
		inflict: "bleed"
	})),
	grizzly: animal("grizzly", "543213", 5, ["claw", "roar"], move("maul", "one heavy, tearing blow", {
		power: 1.15,
		part: "legs",
		maim: .5
	})),
	cougar: animal("cougar", "342432", 3, ["claw", "growl"], move("leap", "always goes first", {
		power: 1.1,
		part: "legs",
		haste: 1
	})),
	bighorn: animal("bighorn ram", "334332", 3, ["kick", "glare"], move("skull ram", "stuns", {
		power: .75,
		part: "head",
		inflict: "stun"
	})),
	bison: animal("bison", "544311", 5, ["stomp", "growl"], move("stampede", "stronger while healthy", {
		power: 1,
		part: "body",
		healthy: .6
	})),
	wombat: animal("wombat", "425214", 2, ["claw", "growl"], trait("armored rump", "tail never breaks, slams ignore guard", {
		"firm tail": 1,
		batter: 1
	})),
	lynx: animal("lynx", "231444", 2, ["claw", "glare"], move("vanish", "strikes and cannot be hit this turn", {
		power: .5,
		part: "legs",
		haste: 1,
		stance: "hidden"
	})),
	tiger: animal("tiger", "442422", 4, ["claw", "roar"], trait("ambush", "half again harder on the first turn", { ambush: 1 })),
	gorilla: animal("gorilla", "542313", 4, ["punch", "roar"], move("chest beat", "more attack and defense", {
		power: 0,
		part: "body",
		lift: {
			attack: 1,
			defense: 1
		}
	})),
	anteater: animal("anteater", "342225", 3, ["claw", "glare"], move("hooked hug", "never misses, tears parts", {
		power: .95,
		part: "legs",
		sure: 1,
		maim: .5
	})),
	spidermonkey: animal("spider monkey", "132444", 2, ["claw", "howl"], move("tail grab", "slows and holds", {
		power: .9,
		part: "tail",
		sap: {
			speed: -1,
			dodge: -1
		}
	})),
	armadillo: animal("armadillo", "315234", 1, ["claw", "glare"], move("roll up", "strikes while guarding", {
		power: .35,
		part: "body",
		haste: 2,
		stance: "covered"
	})),
	capybara: animal("capybara", "413334", 2, ["kick", "glare"], trait("unsuspecting", "the first hit is always free", { unseen: 1 })),
	gigantopithecus: animal("giant ape", "643222", 5, ["punch", "roar"], move("grab", "cannot be dodged", {
		power: 1,
		part: "legs",
		sure: 1
	})),
	lion: animal("lion", "443322", 4, ["claw", "roar"], move("mighty roar", "terrifies: charge stops building", {
		power: .3,
		part: "head",
		sure: 1,
		inflict: "fear"
	})),
	hyena: animal("hyena", "442314", 2, ["claw", "howl"], move("bonecrusher", "breaks parts fast", {
		power: .85,
		part: "head",
		maim: 1
	})),
	daeodon: animal("hell pig", "463321", 5, ["stomp", "growl"], move("bone crusher", "breaks parts", {
		power: 1,
		part: "head",
		maim: .5
	})),
	zebra: animal("zebra", "332532", 4, ["kick", "glare"], trait("dazzle", "harder to hit", { dazzle: 1 })),
	giraffe: animal("giraffe", "432315", 5, ["kick", "glare"], move("neck swing", "never misses, slows", {
		power: .9,
		part: "head",
		sure: 1,
		sap: { speed: -2 }
	})),
	cheetah: animal("cheetah", "141543", 3, ["claw", "growl"], move("sprint", "fast and hard, then slower", {
		power: 1.4,
		part: "legs",
		haste: 1,
		lift: { speed: -1 }
	})),
	polarbear: animal("polar bear", "552213", 5, ["claw", "roar"], move("ice breaker", "goes last, ignores defense", {
		power: 1.05,
		part: "legs",
		raw: 1,
		haste: -1
	})),
	muskox: animal("musk ox", "535212", 4, ["stomp", "growl"], trait("iron skull", "its head never breaks", { "firm head": 1 })),
	wolverine: animal("wolverine", "254313", 1, ["claw", "growl"], trait("never quits", "hits harder the more it hurts", { grit: 1 })),
	hare: animal("Arctic hare", "121554", 1, ["kick", "glare"], trait("zigzag", "harder to hit, and every dodge charges its moves", {
		dazzle: 1,
		zigzag: 2
	})),
	arcticfox: animal("Arctic fox", "222345", 1, ["claw", "howl"], move("snow dive", "strikes and cannot be hit this turn", {
		power: .5,
		part: "legs",
		haste: 1,
		stance: "hidden"
	})),
	snowleopard: animal("snow leopard", "241443", 3, ["claw", "growl"], move("cliff pounce", "ignores defense", {
		power: .95,
		part: "legs",
		raw: 1
	})),
	camel: animal("camel", "523314", 4, ["kick", "growl"], trait("hump", "heals a little after every fight", { hump: 1 })),
	mammoth: animal("woolly mammoth", "643213", 5, ["stomp", "roar"], move("tusk sweep", "also hurts the legs", {
		power: .95,
		part: "head",
		splash: "legs"
	})),
	elephant: animal("elephant", "533214", 5, ["stomp", "roar"], move("trunk throw", "they lose their charge", {
		power: .8,
		part: "head",
		drain: 3
	})),
	hippo: animal("hippo", "554211", 5, ["stomp", "roar"], move("river jaws", "monstrous at full charge", {
		power: .8,
		part: "head",
		surge: .8
	})),
	rhino: animal("rhino", "455211", 5, ["stomp", "growl"], move("horn charge", "devastating, but goes last", {
		power: 1.6,
		part: "head",
		haste: -1
	})),
	buffalo: animal("Cape buffalo", "534312", 5, ["stomp", "glare"], trait("surefooted giant", "its legs never break", { "firm legs": 1 })),
	honeybadger: animal("honey badger", "235224", 1, ["claw", "growl"], trait("fearless", "no fear, stun or poison", {
		"no fear": 1,
		"no stun": 1,
		"no poison": 1
	})),
	sable: animal("sable antelope", "342423", 4, ["kick", "glare"], move("scimitar horns", "also hurts the legs", {
		power: 1,
		part: "head",
		splash: "legs"
	})),
	megatherium: animal("giant sloth", "536113", 5, ["claw", "roar"], move("giant claws", "a very heavy blow", {
		power: 1.2,
		part: "legs"
	}))
};
const species = (id) => SPECIES[id];
const CALM = "capybara";
const AREAS$1 = {
	woods: {
		name: "woods",
		mutated: "ancient woods",
		prey: [
			"wolf",
			"moose",
			"skunk",
			"porcupine",
			"boar",
			"opossum"
		],
		boss: "irishelk"
	},
	mountains: {
		name: "mountains",
		mutated: "broken peaks",
		prey: [
			"grizzly",
			"cougar",
			"bighorn",
			"lynx",
			"bison",
			"wombat"
		],
		boss: "smilodon"
	},
	jungle: {
		name: "jungle",
		mutated: "fever jungle",
		prey: [
			"tiger",
			"gorilla",
			"anteater",
			"armadillo",
			"spidermonkey",
			"capybara"
		],
		boss: "gigantopithecus"
	},
	savanna: {
		name: "savanna",
		mutated: "blood savanna",
		prey: [
			"lion",
			"hyena",
			"giraffe",
			"cheetah",
			"camel",
			"elephant"
		],
		boss: "daeodon"
	},
	tundra: {
		name: "tundra",
		mutated: "howling tundra",
		prey: [
			"polarbear",
			"muskox",
			"wolverine",
			"hare",
			"arcticfox",
			"snowleopard"
		],
		boss: "mammoth"
	},
	delta: {
		name: "delta",
		mutated: "drowned delta",
		prey: [
			"hippo",
			"rhino",
			"buffalo",
			"honeybadger",
			"sable",
			"zebra"
		],
		boss: "megatherium"
	}
};
const AREA_IDS = [
	"woods",
	"mountains",
	"jungle",
	"savanna",
	"tundra",
	"delta"
];
const area = (id) => AREAS$1[id];
// src/rules/creature.ts
const SOURCE = {
	health: "body",
	attack: "head",
	defense: "body",
	speed: "legs",
	dodge: "tail",
	senses: "senses"
};
const purebred = (id) => ({
	head: id,
	body: id,
	legs: id,
	tail: id,
	senses: id,
	special: id
});
const SPLITS = PARTS.flatMap((a, i) => PARTS.slice(i + 1).map((b) => [a, b]));
const builds = (a, b) => SPLITS.flatMap((mine) => {
	const from = (part) => mine.includes(part) ? a : b;
	const body = {
		head: from("head"),
		body: from("body"),
		legs: from("legs"),
		tail: from("tail")
	};
	return [{
		...body,
		senses: a,
		special: b
	}, {
		...body,
		senses: b,
		special: a
	}];
});
const nameOf = (genome) => {
	const [head, body] = [species(genome.head).name, species(genome.body).name];
	return head === body ? head : `${head} ${body}`;
};
const titleOf = ({ genome, secret: hidden }) => hidden === null ? nameOf(genome) : secret(hidden).name;
const secretOf = (genome) => {
	const [a, b] = new Set(PARTS.map((part) => genome[part]));
	return a === void 0 || b === void 0 ? null : secretBetween(a, b);
};
const born = (genome, kills = 0, mutations = []) => {
	const hidden = secretOf(genome);
	const xp = hidden !== null && "quick study" in secret(hidden).perks ? Math.max(kills, RULES.prodigy) : kills;
	return {
		genome,
		mutations,
		meals: 0,
		secret: hidden,
		xp: {
			bite: xp,
			leg: xp,
			body: xp,
			call: xp,
			special: xp,
			guard: xp
		}
	};
};
const sizeOf$1 = ({ body, legs }) => (2 * species(body).size + species(legs).size) / 3;
const costOf = (genome, stat) => {
	const shrunk = species(genome[SOURCE[stat]]).size - sizeOf$1(genome);
	return {
		health: Math.max(0, shrunk),
		defense: Math.max(0, shrunk),
		attack: Math.abs(shrunk),
		speed: Math.max(0, -shrunk),
		dodge: Math.max(0, -shrunk),
		senses: 0
	}[stat] * RULES.resize;
};
const inherited = (genome, stat) => Math.max(.5, species(genome[SOURCE[stat]]).stats[stat] - costOf(genome, stat));
const perk = ({ genome, mutations, secret: hidden }, name) => {
	const { special } = species(genome.special);
	const inborn = special.kind === "trait" ? special.perks[name] ?? 0 : 0;
	const paired = hidden === null ? 0 : secret(hidden).perks[name] ?? 0;
	return mutations.reduce((sum, id) => sum + (mutation(id).perks?.[name] ?? 0), inborn + paired);
};
const statOf = (creature, stat) => {
	const { genome, mutations, meals } = creature;
	const fed = stat === "health" || stat === "attack" ? RULES.hog * meals * perk(creature, "hogzilla") : 0;
	const grown = mutations.reduce((sum, id) => sum + (mutation(id).stats?.[stat] ?? 0), 0);
	return inherited(genome, stat) + grown + fed;
};
const levelOf = ({ xp }, id) => 1 + RULES.kills.filter((kills) => kills <= xp[id]).length;
const basic = (creature, id, kind) => complete({
	...BASICS[kind],
	name: LADDERS[kind][levelOf(creature, id) - 1] ?? kind
});
const moveOf = (creature, id) => {
	const { genome } = creature;
	const { special } = species(genome.special);
	switch (id) {
		case "bite": return basic(creature, id, "bite");
		case "leg": return basic(creature, id, species(genome.legs).legs);
		case "body": return {
			...basic(creature, id, "body"),
			breach: perk(creature, "batter")
		};
		case "call": return complete(CALLS[species(genome.head).call]);
		case "special": return special.kind === "move" ? complete(special.move) : null;
		case "guard": return complete(GUARD);
	}
};
const movesOf = (creature) => MOVES$1.filter((id) => moveOf(creature, id) !== null);
const inflicts = (creature, id) => [moveOf(creature, id)?.inflict, ...creature.mutations.map((each) => mutation(each).inflict?.[id])].filter((status) => status !== void 0);
const growthOf$1 = (creature) => perk(creature, "hogzilla") === 0 ? 1 : Math.min(9, 1 + creature.meals * .16);
// src/rules/focus.ts
const bleeds = (me) => perk(me.creature, "blood focus") > 0;
const canFocus = (me) => bleeds(me) ? me.hp > RULES.blood : me.focus > 0;
const concentrate = (me, move) => {
	if (bleeds(me)) {
		me.hp -= RULES.blood;
		if (move !== "guard") me.sneak = Math.max(me.sneak, RULES.fury);
	} else me.focus -= 1;
	const added = move === "guard" ? RULES.focusGuard : RULES.focusCharge;
	me.charge[move] = bleeds(me) ? RULES.full : Math.min(RULES.full, me.charge[move] + added);
};
// src/rules/wounds.ts
const clamp$1 = (value, low, high) => Math.min(high, Math.max(low, value));
const shift = (me, by, times = 1) => {
	for (const name of STATS) {
		const far = RULES.shift * times;
		if (by[name] !== void 0) me.mods[name] = clamp$1(me.mods[name] + by[name] * times, -Math.max(far, -me.mods[name]), Math.max(far, me.mods[name]));
	}
};
// src/rules/force.ts
const injury = (me, part) => perk(me.creature, "unstoppable") > 0 ? 1 : RULES.broken + (1 - RULES.broken) * me.parts[part];
const stat = (me, name) => Math.max(0, (statOf(me.creature, name) + me.mods[name]) * injury(me, SOURCE[name]));
const might = (me, id, move) => {
	const charge = me.charge[id];
	const ready = (RULES.chargeBase + RULES.chargeStep * charge) * (1 + (move.surge + RULES.reaper * perk(me.creature, "reaper")) * Number(charge === RULES.full));
	const proud = RULES.ego * perk(me.creature, "big ego") * Number(me.hp > RULES.humbled);
	const stilts = 1 + RULES.stilts * perk(me.creature, "high horse") * Number(id === "leg");
	const mood = (1 + proud) * stilts * (1 + move.healthy * me.hp) * (1 + perk(me.creature, "grit") * RULES.grit * (1 - me.hp));
	const skill = (1 + RULES.level * (levelOf(me.creature, id) - 1)) * injury(me, move.part) * (me.status.rage > 0 ? RULES.rage : 1);
	return RULES.hit * RULES.fierce[me.rank] * move.power * ready * mood * skill * (RULES.base + stat(me, "attack"));
};
// src/rules/fight.ts
const freshCharge = () => ({
	bite: RULES.start,
	leg: RULES.start,
	body: RULES.start,
	call: RULES.start,
	special: RULES.start,
	guard: RULES.start
});
const standsOf = (creature, rank) => Number(rank !== "prey" || perk(creature, "possum") > 0) + perk(creature, "undying");
const fighter = (creature, rank) => ({
	creature,
	rank,
	hp: 1,
	stale: 0,
	stance: "open",
	last: standsOf(creature, rank),
	sneak: 1,
	ringing: "not yet",
	awake: false,
	streak: 0,
	wall: 0,
	charge: freshCharge(),
	parts: {
		head: 1,
		body: 1,
		legs: 1,
		tail: 1,
		senses: 1
	},
	status: {
		bleed: 0,
		poison: 0,
		stun: 0,
		blind: 0,
		fear: 0,
		rage: 0
	},
	mods: {
		health: 0,
		attack: 0,
		defense: 0,
		speed: 0,
		dodge: 0,
		senses: 0
	},
	focus: RULES.focus
});
const usable = (me) => movesOf(me.creature).filter((id) => {
	if (id === "special") return me.charge.special >= RULES.specialCharge;
	return id !== "guard" || me.status.rage === 0;
});
const isCalm = ({ creature }) => creature.genome.body === CALM;
// src/ui/brush.ts
const INK$1 = "#1a1430";
const CREAM = "#f3e6cb";
const GOLD = "#ffd268";
const makeCanvas = (w, h) => {
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	return canvas;
};
// src/ui/chart.ts
const ring = (cx, cy, radius) => STATS.map((_, i) => [cx + Math.sin(i / 6 * Math.PI * 2) * radius(i), cy - Math.cos(i / 6 * Math.PI * 2) * radius(i)]);
const trace = ({ context }, points, stroke, fill) => {
	context.beginPath();
	for (const [x, y] of points) context.lineTo(x, y);
	context.closePath();
	context.fillStyle = fill;
	context.fill();
	context.strokeStyle = stroke;
	context.lineWidth = 1;
	context.lineJoin = "round";
	context.stroke();
};
const STEP = 4.2;
const FARTHEST$1 = 7.3 * STEP;
const cornersOf = ({ creature, mods }) => STATS.map((name) => Math.min(FARTHEST$1, Math.max(0, statOf(creature, name) + (mods?.[name] ?? 0)) * STEP));
const INKS = [["#1f7a3d", "rgba(63,186,106,.55)"], ["#a81f3c", "rgba(226,61,91,.4)"]];
const paintRivals = (pen, [mine, theirs], x, y) => {
	if (mine === void 0 || theirs === void 0) return;
	pen.slab([
		x - 89,
		y - 55,
		178,
		24
	], INK$1, 6);
	pen.slab([
		x - 88,
		y - 54,
		176,
		24
	], CREAM, 5);
	pen.text(titleOf(mine.creature), x - 82, y - 50, INKS[0][0], {
		room: 78,
		face: "bold"
	});
	pen.text(titleOf(theirs.creature), x + 82, y - 50, INKS[1][0], {
		room: 78,
		face: "bold",
		align: "right"
	});
};
const LABELS = [
	[0, -39.5],
	[54, -20],
	[54, 13],
	[0, 31.5],
	[-54, 13],
	[-54, -20]
];
const paintChart = (pen, { x, y, animals }) => {
	pen.slab([
		x - 89,
		y - 42,
		178,
		84
	], INK$1, 6);
	pen.slab([
		x - 88,
		y - 41,
		176,
		82
	], CREAM, 5);
	paintRivals(pen, animals, x, y);
	trace(pen, ring(x, y, () => 21), "#a58fa0", "#e4d3b1");
	for (const [i, animal] of animals.entries()) {
		const [stroke, fill] = INKS[i % 2] ?? INKS[0];
		const far = cornersOf(animal);
		trace(pen, ring(x, y, (k) => far[k] ?? 0), stroke, fill);
	}
	const [only, rival] = animals;
	for (const [i, name] of STATS.entries()) {
		const [dx, dy] = LABELS[i] ?? [0, 0];
		const value = only === void 0 || rival !== void 0 ? "" : ` ${Math.round(statOf(only.creature, name) * 10) / 10}`;
		pen.text(name + value, x + dx, y + dy, "#2b1d3f", { align: "middle" });
	}
};
// src/ui/pill.ts
const LEDGE = 1.6;
const RIM = 1.2;
const LIT = "rgba(255,255,255,.3)";
const WHITE = "#ffffff";
const skin = (face, ledge) => ({
	face,
	ledge,
	ink: WHITE,
	rim: LIT
});
const MOVES = {
	bite: skin("#c04e1e", "#6e2712"),
	leg: skin("#c22f4a", "#6d1730"),
	body: skin("#96690f", "#573b08"),
	call: skin("#8052c4", "#472a7a"),
	special: skin("#25845a", "#134a33"),
	guard: skin("#2f78a8", "#184362")
};
const AREAS = {
	"wild woods": skin("#2b6e4b", "#163f2a"),
	"wild mountains": skin("#566a8a", "#333f55"),
	"wild jungle": skin("#4a7a26", "#2a4715"),
	"wild savanna": skin("#a8600f", "#613607"),
	"wild tundra": skin("#3579ab", "#1c4463"),
	"wild delta": skin("#1c7583", "#0f434b"),
	"mutated woods": skin("#1c4a4c", "#0c2627"),
	"mutated mountains": skin("#6e2a35", "#3c131b"),
	"mutated jungle": skin("#7a2f68", "#46173a"),
	"mutated savanna": skin("#8a1f22", "#4c0c11"),
	"mutated tundra": skin("#28406f", "#131f3b"),
	"mutated delta": skin("#3a5648", "#1e2f27")
};
const GROWTHS = {
	head: MOVES.bite,
	body: MOVES.body,
	legs: MOVES.leg,
	tail: skin("#4a7a26", "#2a4715"),
	senses: skin("#8052c4", "#472a7a"),
	reflexes: skin("#2f78a8", "#184362")
};
const growthOf = (id) => GROWTHS[mutation(id).part];
const KINS = {
	plain: skin("#54418a", "#33265c"),
	heal: skin("#23804a", "#14502d")
};
const PICKED = {
	face: GOLD,
	ledge: "#a87a1c",
	ink: "#2b1d3f",
	rim: "rgba(255,255,255,.55)"
};
const shut = (face, ledge) => ({
	face,
	ledge,
	ink: "#b3a6c9",
	rim: "rgba(255,255,255,.08)"
});
const SHUT = {
	plain: shut("#3d3355", "#2a2240"),
	heal: shut("#1b4233", "#102b20")
};
const veil = (touch) => ({
	none: "rgba(0,0,0,0)",
	over: "rgba(255,255,255,.07)",
	down: "rgba(16,8,34,.22)"
})[touch];
const paintPill = (pen, [x, y, w, h], { face, ledge, rim }, touch, cover) => {
	const round = Math.min(12, (h - LEDGE) / 2);
	const top = touch === "down" ? y + LEDGE : y;
	const tall = h - LEDGE;
	if (touch !== "none") pen.slab([
		x - 1.3,
		top - 1.3,
		w + 2.6,
		tall + 2.6 + (touch === "over" ? LEDGE : 0)
	], WHITE, round + 1.3);
	if (touch !== "down") pen.slab([
		x,
		y + LEDGE,
		w,
		tall
	], ledge, round);
	pen.slab([
		x,
		top,
		w,
		tall
	], face, round);
	if (cover !== void 0) pen.inside([
		x,
		top,
		w,
		tall
	], round, () => {
		cover([
			x,
			top,
			w,
			tall
		]);
	});
	pen.ring([
		x + RIM / 2,
		top + RIM / 2,
		w - RIM,
		tall - RIM
	], rim, round - RIM / 2, RIM);
	pen.slab([
		x,
		top,
		w,
		tall
	], veil(touch), round);
	return [
		x,
		top,
		w,
		tall
	];
};
const MOODS = {
	bleed: "#ff9db0",
	poison: "#a6e05a",
	stun: "#ffd84f",
	blind: "#c9bce8",
	fear: "#86cdf5",
	rage: "#ff4a3d",
	up: "#a5ecb4",
	down: "#ff9a8c"
};
const EMPTY = "rgba(16,10,32,.42)";
// src/ui/attack.ts
const PIP = {
	x: 8,
	y: 28,
	w: 11.5,
	h: 4,
	pitch: 13
};
const FACE = {
	right: 86,
	text: 26.5
};
const pipX = (k) => PIP.x + k * PIP.pitch;
const pipTint = (k, [full, all, extra = 0], ink) => {
	if (k >= full + extra) return EMPTY;
	if (full + extra === all) return GOLD;
	return k < full ? ink : "rgba(255,255,255,.62)";
};
const paintPips = (pen, { pips }, ink, [x, y]) => {
	for (let k = 0; k < pips[1]; k++) pen.slab([
		x + pipX(k),
		y + PIP.y,
		PIP.w,
		PIP.h
	], pipTint(k, pips, ink), 2);
};
const paintKills = (pen, { kills: [made, all], press }, ink, [x, y]) => {
	const full = press === null ? ink : CREAM;
	for (let k = 0; k < all; k++) pen.icon("skull", x + FACE.text + k * 7.6, y + 12.4, k < made ? full : EMPTY, 6.8);
};
const paintSign = (pen, { icon, level }, ink, [x, y]) => {
	pen.slab([
		x + 6,
		y + 2.8,
		16.5,
		16.5
	], "rgba(26,20,48,.4)", 8.25);
	pen.icon(icon, x + (level > 0 ? 9.6 : 8.2), y + (level > 0 ? 3.3 : 5), ink, level > 0 ? 9.2 : 12);
	if (level === 0) return;
	const top = level === 6;
	pen.slab([
		x + 5.2,
		y + 12.6,
		18.1,
		7.2
	], top ? GOLD : INK$1, 3.6);
	pen.text(`Lv. ${level}`, x + 14.25, y + 12.7, top ? INK$1 : GOLD, {
		size: .68,
		align: "middle",
		face: top ? "bold" : "plain"
	});
};
const flagsOf = (effects) => {
	const marked = effects.flatMap(({ word, status, needs }) => status === null ? [] : [{
		word,
		status,
		needs
	}]);
	return [...new Set(marked.map(({ needs }) => needs))].map((needs) => {
		const here = marked.filter((each) => each.needs === needs);
		return {
			needs,
			words: here.map(({ word }) => word),
			tint: MOODS[here[0]?.status ?? "up"]
		};
	});
};
const LINE = 6.2;
const SMALL$1 = {
	size: .71,
	align: "middle"
};
const boxOf = (pen, { needs, words }) => {
	const w = Math.max(...words.map((word) => pen.width(word, {
		...SMALL$1,
		face: "bold"
	}))) + 5;
	const middle = pipX(needs - 1) + PIP.w / 2;
	const h = 7 + (words.length - 1) * LINE;
	return [
		Math.min(FACE.right + 1 - w, middle - w / 2),
		25.8 - h,
		w,
		h
	];
};
const paintFlag = (pen, flag, lit, [x, y]) => {
	const [left, top, w, h] = boxOf(pen, flag);
	const [back, ink] = lit ? [flag.tint, INK$1] : ["rgba(26,20,48,.85)", flag.tint];
	pen.slab([
		x + left,
		y + top,
		w,
		h
	], back, 3.2);
	pen.tip(x + pipX(flag.needs - 1) + PIP.w / 2, y + top + h, 1.8, back);
	for (const [i, word] of flag.words.entries()) pen.text(word, x + left + w / 2, y + top - .1 + i * LINE, ink, {
		...SMALL$1,
		face: lit ? "bold" : "plain"
	});
};
const paintAttack = (pen, card, face, ink) => {
	const [x, y] = face;
	const { title, note, effects, pips: [full, , extra = 0] } = card;
	const flags = flagsOf(effects);
	paintSign(pen, card, ink, face);
	pen.text(title, x + FACE.text, y + 3.4, ink, { room: FACE.right - FACE.text - (note === "" ? 0 : pen.width(note) + 3) });
	pen.text(note, x + FACE.right, y + 3.4, ink, { align: "right" });
	paintKills(pen, card, ink, face);
	const rest = effects.filter(({ status }) => status === null).map(({ word }, i) => i === 0 ? spoken(word) : word).join(", ");
	const room = Math.min(FACE.right + 1, ...flags.map((flag) => boxOf(pen, flag)[0] - 2)) - PIP.x;
	pen.text(rest, x + PIP.x, y + 20, ink, {
		size: .77,
		room
	});
	paintPips(pen, card, ink, face);
	for (const flag of flags) paintFlag(pen, flag, card.press !== null && full + extra >= flag.needs, face);
};
// src/places/plot.ts
const WORLD = {
	left: -40,
	right: 680,
	w: 720,
	h: 450,
	floor: 357,
	middle: 320,
	horizon: 317
};
const hash = (x, y = 0) => {
	const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
	return value - Math.floor(value);
};
// src/ui/covers.ts
const disc$2 = (put, [x, y, r], colour) => {
	for (let row = -r; row <= r; row++) {
		const half = Math.sqrt(Math.max(0, r * r - row * row));
		if (half > 0) put(x - half, y + row, half * 2, 1, colour);
	}
};
const line = (put, [x1, y1, x2, y2], colour, thick = 1) => {
	const far = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
	for (let i = 0; i <= far; i++) put(x1 + (x2 - x1) * i / far, y1 + (y2 - y1) * i / far, thick, thick, colour);
};
const stars = (put, w, h, colour) => {
	for (let i = 0; i < 12; i++) put(hash(i, 41) * w, hash(i, 42) * h * .6, 1, 1, colour);
};
const ground = (put, [w, h], high, colour) => {
	for (let x = 0; x < w; x++) put(x, h - high(x), 1, high(x) + 1, colour);
};
const shadow = (put, rows, [left, top], colour) => {
	for (const [y, row] of rows.entries()) for (let x = 0; x < row.length; x++) if (row[x] === "#") put(left + x, top + y, 1, 1, colour);
};
const WOLF = [
	"...............##......",
	"...............#######.",
	"...............#######.",
	".............#########.",
	".....###..###########..",
	"..################.....",
	".################......",
	"################.......",
	"###.###########........",
	"###..####..####........",
	"##.#####...####........",
	"...####.....####.......",
	"...##.#.....##.#.......",
	"....#####....#####....."
];
const CAT = [
	".##.................",
	"##...............#..",
	"##.............###..",
	"#.............####..",
	"##...........######.",
	"##...##....#########",
	".##################.",
	"..###############...",
	"....############....",
	"....###########.....",
	".....####.####......",
	"...######..###......",
	"...#####....####....",
	"...#######..#####...",
	".....##.##...##.##.."
];
const begin = (put, w, h) => {
	for (let k = 0; k < 9; k++) {
		const turn = Math.PI * (1 + k / 8);
		line(put, [
			24,
			h - 8,
			24 + Math.cos(turn) * 60,
			h - 8 + Math.sin(turn) * 60
		], "#d98a35", 3);
	}
	disc$2(put, [
		24,
		h - 8,
		10
	], "#ffe08a");
	ground(put, [w, h], (x) => 7 + Math.sin(x / 12 + 2) * 3, "#7a3d0f");
	shadow(put, WOLF, [66, h - 23], "#40200a");
};
const union = (put, w, h) => {
	stars(put, w, h, "#a99be0");
	ground(put, [w, h], () => 5, "#2a2055");
	for (const [x, high] of [[12, h - 13], [78, h - 15]]) {
		put(x - 4, h - high, 8, high, "#231a49");
		put(x - 6, h - high - 2, 12, 3, "#231a49");
		put(x - 1, h - high + 5, 3, 4, "#a6e05a");
	}
	let [x, y] = [15, 2];
	for (const [dx, dy] of [
		[8, 4],
		[-1, 3],
		[10, 3],
		[-1, 3],
		[9, 2]
	]) {
		line(put, [
			x,
			y,
			x + dx,
			y + dy
		], "#ffe98a", 2);
		x += dx;
		y += dy;
	}
};
const CUP = [
	[
		-6,
		0,
		12,
		6
	],
	[
		-4,
		6,
		8,
		4
	],
	[
		-9,
		1,
		3,
		1
	],
	[
		-9,
		1,
		1,
		5
	],
	[
		-8,
		5,
		3,
		1
	],
	[
		6,
		1,
		3,
		1
	],
	[
		8,
		1,
		1,
		5
	],
	[
		5,
		5,
		3,
		1
	]
];
const brags = (put, w, h) => {
	put(0, h - 12, w, 13, "#5c3d0b");
	put(0, h - 12, w, 1, "#c9922c");
	for (const x of [12, w - 12]) {
		const top = h - 30;
		for (const [dx, dy, wide, high] of CUP) put(x + dx, top + dy, wide, high, "#ffd268");
		put(x - 1, top + 10, 3, 5, "#e0a83a");
		put(x - 5, top + 15, 11, 3, "#e0a83a");
		put(x - 4, top + 1, 2, 6, "#fff0b8");
	}
	for (let i = 0; i < 12; i++) put(26 + hash(i, 61) * 42, 2 + hash(i, 62) * 20, 2, 1, [
		"#ffd268",
		"#ff9a6b",
		"#fff0b8"
	][i % 3] ?? "");
};
const lick$1 = (put, w, h) => {
	disc$2(put, [
		78,
		8,
		5
	], "#ffe0c4");
	ground(put, [w, h], (x) => 11 + Math.sin(x / 13) * 3, "#c0698a");
	put(0, h - 7, w, 8, "#6e3350");
	for (let i = 0; i < 8; i++) put(hash(i, 51) * w, h - 6 + hash(i, 52) * 5, 7, 1, "#f0a8bf");
	shadow(put, CAT, [3, h - 21], "#40182c");
};
const feast$1 = (put, w, h) => {
	disc$2(put, [
		20,
		h - 19,
		9
	], "#ffb054");
	ground(put, [w, h], (x) => 7 + Math.sin(x / 10) * 2, "#5c1a18");
	const [bone, y] = ["#f0dcc0", h - 7];
	line(put, [
		50,
		y - 11,
		80,
		y - 8
	], bone, 2);
	for (let k = 0; k < 6; k++) for (let q = 0; q < 10 - k * .6; q++) put(53 + k * 4 + Math.sin(q / 3) * 2.5, y - 10 + q + k * .4, 1, 1, bone);
	for (const [x, v] of [
		[34, 5],
		[44, 9],
		[61, 4]
	]) {
		line(put, [
			x - 4,
			v - 2,
			x,
			v
		], "#40100f");
		line(put, [
			x,
			v,
			x + 4,
			v - 2
		], "#40100f");
	}
};
const GRASS = [
	"#3f7d35",
	"#2d5f2a",
	"#54963f"
];
const stalk = (put, w, h) => {
	const eyes = h - 26;
	for (const x of [w - 31, w - 20]) {
		put(x, eyes, 6, 4, "#ffd84a");
		put(x + 1, eyes - 1, 4, 6, "#ffd84a");
		put(x + 2, eyes - 1, 2, 6, "#1a1408");
	}
	for (let x = -2; x < w + 2; x += 2) {
		const [high, lean] = [h * (.45 + hash(x) * .5), (hash(x, 2) - .5) * 7];
		const parted = Math.abs(x - w + 23) < 10 && high > h - eyes - 6;
		const top = parted ? eyes + 6 : h - high;
		line(put, [
			x,
			h,
			x + lean * (parted ? .4 : 1),
			top
		], GRASS[Math.floor(hash(x, 4) * 3)] ?? "", 2);
	}
};
const SCALE = 12;
const guard = (put, w, h) => {
	for (let row = Math.ceil(h / 9); row >= -1; row--) for (let x = (row % 2 === 0 ? 0 : SCALE) - SCALE; x < w + SCALE; x += 24) {
		disc$2(put, [
			x + .5,
			row * 9,
			SCALE
		], "#28668f");
		disc$2(put, [
			x + .5,
			row * 9 - 1,
			11
		], "#2f78a8");
	}
};
const COVERS = {
	begin: {
		colours: ["#c2701f", "#74390a"],
		draw: begin
	},
	union: {
		colours: ["#4b3a86", "#28204f"],
		draw: union
	},
	brags: {
		colours: ["#8a5f16", "#513506"],
		draw: brags
	},
	lick: {
		colours: ["#a3506e", "#602a40"],
		draw: lick$1
	},
	feast: {
		colours: ["#8f2f2a", "#521512"],
		draw: feast$1
	},
	stalk: {
		colours: ["#1a3a1c", "#173316"],
		draw: stalk
	},
	guard: {
		colours: ["#2f78a8", "#184362"],
		draw: guard
	}
};
const coloursOf$1 = (id) => COVERS[id].colours;
const dull = (colour) => {
	const [r = 0, g = 0, b = 0] = [
		1,
		3,
		5
	].map((at) => Number.parseInt(colour.slice(at, at + 2), 16));
	const light = (r * .3 + g * .59 + b * .11) / 255;
	return `rgb(${[
		42,
		34,
		62
	].map((low) => Math.round(low + light * 62)).join(" ")})`;
};
const drawCover = (id, [w, h], put) => {
	put(0, 0, w, h, COVERS[id].colours[0]);
	COVERS[id].draw(put, w, h);
};
const DRAWN$1 = /* @__PURE__ */ new Map();
const coverOf = (id, [w, h], shut) => {
	const key = `${id} ${w} ${h} ${shut}`;
	const known = DRAWN$1.get(key);
	if (known !== void 0) return known;
	const canvas = makeCanvas(w, h);
	const context = canvas.getContext("2d");
	if (context !== null) drawCover(id, [w, h], (x, y, wide, high, colour) => {
		context.fillStyle = shut ? dull(colour) : colour;
		context.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(wide)), Math.max(1, Math.round(high)));
	});
	DRAWN$1.set(key, canvas);
	return canvas;
};
// src/ui/scenery.ts
const VIEW = {
	w: 93,
	h: 35
};
const disc$1 = (put, [x, y, r], tone) => {
	for (let row = -r; row <= r; row++) {
		const half = Math.sqrt(r * r - row * row);
		put(x - half, y + row, half * 2, 1, tone);
	}
};
const fir = (put, x, high, tone) => {
	for (let row = 0; row < high; row++) {
		const wide = 1 + row % 5 + row / 4;
		put(x - wide / 2, VIEW.h - high + row, wide, 1, tone);
	}
};
const bareTree = (put, x, high) => {
	const top = VIEW.h - high;
	put(x, top, 2, high, "dark");
	for (let k = 0; k < 4; k++) {
		put(x - 2 - k, top + 6 - k * 2, 2, 1, "dark");
		put(x + 2 + k, top + 8 - k * 2, 2, 1, "dark");
	}
};
const rowOf = (step, plant) => {
	for (let x = -4; x < VIEW.w + 6; x += step) plant(x);
};
const behind$1 = (put) => {
	rowOf(9, (x) => {
		fir(put, x, 12 + hash(x, 0) * 7, "light");
	});
};
const woods = (put) => {
	behind$1(put);
	rowOf(12, (x) => {
		fir(put, x, 17 + hash(x, 1) * 7, "dark");
	});
};
const deadWoods = (put) => {
	behind$1(put);
	rowOf(12, (x) => {
		bareTree(put, x, 17 + hash(x, 1) * 7);
	});
	for (const x of [
		16,
		47,
		76
	]) {
		put(x, VIEW.h - 4, 1, 4, "spark");
		put(x - 2, VIEW.h - 6, 5, 2, "spark");
	}
};
const range = (put, peaks, high, tone) => {
	for (const [i, x] of peaks.entries()) {
		const tall = high + hash(i, peaks[0]) * 5;
		for (let row = 0; row < tall; row++) {
			put(x - row, VIEW.h - tall + row, row * 2 + 1, 1, tone);
			if (tone === "light" && row < 5) put(x - row + Number(row > 3), VIEW.h - tall + row, row * 1.4 + 1, 1, "spark");
		}
	}
};
const mountains = (put) => {
	range(put, [
		10,
		38,
		70,
		92
	], 24, "light");
	range(put, [
		-2,
		24,
		54,
		82
	], 16, "dark");
};
const plain = (put) => {
	for (let x = 0; x < VIEW.w; x++) {
		put(x, VIEW.h - 8 - Math.sin(x / 11) * 2, 1, 12, "light");
		put(x, VIEW.h - 4 - hash(x) * 3, 1, 8, "dark");
	}
	for (const [x, size] of [[20, 1], [44, .7]]) {
		put(x - 11 * size, VIEW.h - 20 * size - 2, 22 * size, 3, "dark");
		put(x - 8 * size, VIEW.h - 22 * size - 2, 15 * size, 2, "dark");
		put(x, VIEW.h - 18 * size, 2, 20, "dark");
		put(x - 4 * size, VIEW.h - 16 * size, 4 * size, 1, "dark");
	}
};
const savanna = (put) => {
	disc$1(put, [
		68,
		20,
		9
	], "spark");
	plain(put);
};
const eclipse = (put) => {
	disc$1(put, [
		68,
		20,
		11
	], "spark");
	disc$1(put, [
		68,
		20,
		9
	], "deep");
	plain(put);
};
const bergs = (put, snow) => {
	for (const [x, high, tone] of [
		[
			26,
			17,
			"light"
		],
		[
			66,
			20,
			"light"
		],
		[
			88,
			12,
			"dark"
		]
	]) for (let row = 0; row < high; row++) {
		put(x - row * 1.6, VIEW.h - high + row - 3, row * 3.2 + 1, 1, tone);
		if (row < 5) put(x - row * 1.4, VIEW.h - high + row - 3, row * 2, 1, "spark");
	}
	for (let x = 0; x < VIEW.w; x++) put(x, VIEW.h - 6 - Math.sin(x / 8) * 2, 1, 12, snow);
};
const tundra = (put) => {
	for (let i = 0; i < 22; i++) put(hash(i) * VIEW.w, hash(i, 3) * 22, 1, 1, "spark");
	bergs(put, "spark");
};
const aurora = (put) => {
	for (let x = 0; x < VIEW.w; x++) {
		const y = 7 + Math.sin(x / 9) * 4;
		for (let k = 0; k < 7; k++) if (k > 4 || (x + k) % 2 === 1) put(x, y - k, 1, 1, k > 4 ? "spark" : "deep");
	}
	bergs(put, "dark");
};
const palm = (put, [x, high, side], tone) => {
	for (let k = 0; k < high; k++) put(x + Math.sin(k / high * 1.4) * 3 * side, VIEW.h - k, 2, 1, tone);
	for (const [dx, dy] of [
		[-9, 3],
		[-7, -3],
		[-1, -5],
		[6, -4],
		[9, 2],
		[6, 6],
		[-6, 7]
	]) for (let i = 0; i <= 9; i++) put(x + 3 * side + dx * i / 9, VIEW.h - high + dy * i / 9 + i * i / 27, 2, i < 6 ? 2 : 1, tone);
};
const palms = (put) => {
	disc$1(put, [
		72,
		9,
		5
	], "spark");
	for (let x = 0; x < VIEW.w; x++) put(x, VIEW.h - 6 - Math.sin(x / 7) * 2, 1, 12, "light");
	for (const [x, high] of [[30, 17], [55, 15]]) palm(put, [
		x,
		high,
		.8
	], "light");
	for (const each of [
		[
			8,
			22,
			1
		],
		[
			45,
			18,
			-1
		],
		[
			80,
			23,
			-1
		]
	]) palm(put, each, "dark");
	for (let x = 0; x < VIEW.w; x++) put(x, VIEW.h - 3 - hash(x) * 2, 1, 6, "dark");
};
const reed = (put, i) => {
	const [x, high, lean] = [
		i < 13 ? i * 2.4 - 2 : 63 + (i - 13) * 2.5,
		10 + hash(i) * 13,
		(hash(i, 1) - .5) * 6
	];
	for (let k = 0; k <= high; k++) put(x + lean * k / high, VIEW.h - k, 1, 1, "dark");
	if (hash(i, 2) > .55) put(x + lean - .5, VIEW.h - high - 1, 2, 5, "deep");
};
const reeds = (put) => {
	disc$1(put, [
		46,
		VIEW.h - 9,
		9
	], "spark");
	put(0, VIEW.h - 9, VIEW.w, 10, "light");
	for (let k = 0; k < 4; k++) put(39 + k, VIEW.h - 8 + k * 2, 14 - k * 2, 1, "spark");
	for (let i = 0; i < 6; i++) put(hash(i, 21) * VIEW.w, VIEW.h - 8 + hash(i, 22) * 7, 3 + hash(i, 23) * 7, 1, "dark");
	for (let i = 0; i < 26; i++) reed(put, i);
};
const scene = (draw, [sky, light, dark, spark, deep = dark]) => ({
	draw,
	tones: {
		sky,
		light,
		dark,
		spark,
		deep
	}
});
const SCENES = {
	"wild woods": scene(woods, [
		"#2b6e4b",
		"#3c8a60",
		"#1d5237",
		"#5aa87a"
	]),
	"wild mountains": scene(mountains, [
		"#566a8a",
		"#7488a8",
		"#3f506d",
		"#dfe8f5"
	]),
	"wild jungle": scene(palms, [
		"#4a7a26",
		"#63983a",
		"#2f5517",
		"#d9e88a"
	]),
	"wild delta": scene(reeds, [
		"#1c7583",
		"#33929f",
		"#0f4f5b",
		"#ffe0a0",
		"#6b4522"
	]),
	"wild savanna": scene(savanna, [
		"#a8600f",
		"#c47c24",
		"#7e4508",
		"#ffd98a"
	]),
	"wild tundra": scene(tundra, [
		"#3579ab",
		"#5596c6",
		"#235b86",
		"#e8f6ff"
	]),
	"mutated woods": scene(deadWoods, [
		"#1c4a4c",
		"#2c6a69",
		"#113335",
		"#5fe0d0"
	]),
	"mutated savanna": scene(eclipse, [
		"#8a1f22",
		"#ab3230",
		"#5e1016",
		"#ffb27a",
		"#2a0a14"
	]),
	"mutated tundra": scene(aurora, [
		"#28406f",
		"#3c5a92",
		"#182a4e",
		"#a8f07a",
		"#5fae7c"
	])
};
const GREY = {
	sky: "#3d3355",
	light: "#4b4066",
	dark: "#302845",
	spark: "#574b73",
	deep: "#302845"
};
const DRAWN = /* @__PURE__ */ new Map();
const sceneryOf = (place, shut) => {
	const found = SCENES[place];
	if (found === void 0) return null;
	const key = `${place} ${shut}`;
	const known = DRAWN.get(key);
	if (known !== void 0) return known;
	const canvas = makeCanvas(VIEW.w, VIEW.h);
	const context = canvas.getContext("2d");
	const tones = shut ? GREY : found.tones;
	if (context !== null) {
		context.fillStyle = tones.sky;
		context.fillRect(0, 0, VIEW.w, VIEW.h);
		found.draw((x, y, w, h, tone) => {
			context.fillStyle = tones[tone];
			context.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
		});
	}
	DRAWN.set(key, canvas);
	return canvas;
};
// src/ui/homes.ts
const FARM = skin("#a03c34", "#5c1d18");
const homeSkin = ({ home }) => home === "farm" ? FARM : AREAS[`wild ${home}`];
const STRIP = {
	w: 80,
	h: 19
};
const BARN = [
	[
		1,
		9,
		12,
		8,
		"#c9564b"
	],
	[
		-1,
		9,
		16,
		1,
		"#5c1d18"
	],
	[
		1,
		8,
		12,
		1,
		"#5c1d18"
	],
	[
		2,
		7,
		9,
		1,
		"#5c1d18"
	],
	[
		4,
		6,
		6,
		1,
		"#5c1d18"
	],
	[
		5,
		12,
		4,
		5,
		"#f3dcb0"
	]
];
const paintFarm = (context) => {
	const put = (x, y, w, h, colour) => {
		context.fillStyle = colour;
		context.fillRect(x, y, w, h);
	};
	put(0, 0, STRIP.w, STRIP.h, FARM.face);
	for (let x = 0; x < STRIP.w; x++) put(x, Math.round(STRIP.h - 3 - Math.sin(x / 9)), 1, 6, "#7b2822");
	put(16, 12, 46, 1, "#d98a7d");
	for (let x = 18; x < 62; x += 7) put(x, 10, 2, 7, "#d98a7d");
	for (const left of [3, 63]) for (const [x, y, w, h, colour] of BARN) put(left + x, y - 1, w, h, colour);
};
const ROUND = 9;
const depthAt = (x, y, [w, h]) => {
	const [dx, dy] = [Math.max(ROUND - x, x - (w - 1 - ROUND), 0), Math.max(ROUND - y, y - (h - 1 - ROUND), 0)];
	return dx > 0 && dy > 0 ? ROUND - Math.hypot(dx, dy) : Math.min(x, y, w - 1 - x, h - 1 - y);
};
const stoneAt = (x, y, deep) => {
	if (hash(x >> 2, y >> 1) > .82) return "#5f5a66";
	if ((x + y) % 23 === 0) return "#46414f";
	return deep < .9 ? "#e6e0ec" : "#a9a3b4";
};
const paintStone = (context) => {
	for (let y = 0; y < STRIP.h; y++) for (let x = 0; x < STRIP.w; x++) {
		const deep = depthAt(x, y, [STRIP.w, STRIP.h]);
		if (deep < -1 || deep >= 2.7) continue;
		context.fillStyle = stoneAt(x, y, deep);
		context.fillRect(x, y, 1, 1);
	}
};
const MADE = /* @__PURE__ */ new Map();
const made = (key, paint) => {
	const known = MADE.get(key);
	if (known !== void 0) return known;
	const canvas = makeCanvas(STRIP.w, STRIP.h);
	const context = canvas.getContext("2d");
	if (context !== null) paint(context);
	MADE.set(key, canvas);
	return canvas;
};
const homeStrip = ({ home }) => made(home, (context) => {
	const scenery = home === "farm" ? null : sceneryOf(`wild ${home}`, false);
	if (scenery === null) paintFarm(context);
	else context.drawImage(scenery, -6, STRIP.h - scenery.height);
});
const stoneRim = () => made("stone", paintStone);
// ../prototype5/animals.js
const COATS = {
	tiger: [
		"#1f1118",
		"#5e2520",
		"#b2512a",
		"#e5852f",
		"#f8b257",
		"#fff0d2"
	],
	bear: [
		"#20131c",
		"#462a2a",
		"#6e4632",
		"#96653f",
		"#be8d58",
		"#e6c594"
	],
	elk: [
		"#221620",
		"#513a34",
		"#866149",
		"#b28a62",
		"#d6b487",
		"#f3e2c0"
	],
	elkNeck: [
		"#1c121b",
		"#35242a",
		"#543a37",
		"#725043",
		"#936b55",
		"#b48f74"
	],
	boar: [
		"#1a141e",
		"#352a32",
		"#554540",
		"#786353",
		"#9d876e",
		"#c9b698"
	],
	bison: [
		"#20141a",
		"#482f2b",
		"#74503a",
		"#9b7049",
		"#c0945f",
		"#dfbf8c"
	],
	shag: [
		"#160e16",
		"#2b1d23",
		"#46302d",
		"#614437",
		"#7d5b46",
		"#a07c5f"
	],
	skunk: [
		"#0d0c16",
		"#1c1a2a",
		"#2f2d42",
		"#48475f",
		"#e9e4d8",
		"#fffdf2"
	],
	hyena: [
		"#21171c",
		"#4f3b34",
		"#85684c",
		"#b3966a",
		"#d6bd8c",
		"#f0e1ba"
	],
	hyenaDark: [
		"#120d14",
		"#251b22",
		"#3b2c30",
		"#56423f",
		"#77605a",
		"#a08a7c"
	],
	hyenaMane: [
		"#21171c",
		"#3f2e2b",
		"#5a4236",
		"#775a45",
		"#957556",
		"#b3966a"
	],
	elephant: [
		"#1d1a28",
		"#413d50",
		"#686577",
		"#8e8b99",
		"#b3b0b6",
		"#d9d5d2"
	],
	capy: [
		"#24161a",
		"#5c362a",
		"#8b5637",
		"#b57a4a",
		"#d19c62",
		"#ecc992"
	],
	capyNose: [
		"#1c1218",
		"#4a3230",
		"#6b4a40",
		"#8a6654",
		"#a98670",
		"#f0dcb4"
	],
	irish: [
		"#23151b",
		"#563329",
		"#8a5538",
		"#b57a4a",
		"#d6a56c",
		"#f0d6a6"
	],
	moose: [
		"#17111a",
		"#30232a",
		"#4d3936",
		"#6b5144",
		"#8c6d58",
		"#b39678"
	],
	mooseLeg: [
		"#1d1620",
		"#4a3f42",
		"#6f6260",
		"#948680",
		"#b7aaa0",
		"#d8cdc0"
	],
	cougar: [
		"#2a1a1e",
		"#6e4533",
		"#a5704a",
		"#cb9660",
		"#e4bb83",
		"#f8e6c4"
	],
	cheetah: [
		"#1f1518",
		"#7a4a28",
		"#bd8038",
		"#e2aa52",
		"#f3cb7e",
		"#fff0cc"
	],
	snow: [
		"#20202e",
		"#555767",
		"#8b8d9a",
		"#b9b9bf",
		"#dad8d4",
		"#f8f4ea"
	],
	lynx: [
		"#261c22",
		"#62483e",
		"#957258",
		"#bd9a76",
		"#d9bd98",
		"#f6ead2"
	],
	polar: [
		"#2a2733",
		"#77727c",
		"#ada79f",
		"#d8d1bd",
		"#efe8d2",
		"#fffcee"
	],
	wolverine: [
		"#140e14",
		"#2a1c20",
		"#43302c",
		"#5f463a",
		"#b08d62",
		"#d9bb8a"
	],
	ratel: [
		"#0c0b12",
		"#1a1920",
		"#2b2a31",
		"#434148",
		"#c9c5bb",
		"#f1eee2"
	],
	arctic: [
		"#262a3c",
		"#68718c",
		"#a0abc0",
		"#ced6de",
		"#ebeeee",
		"#ffffff"
	],
	rhino: [
		"#1f1b22",
		"#48414a",
		"#6f666b",
		"#958b8b",
		"#b8aea8",
		"#d9d1c6"
	],
	dog: [
		"#24161c",
		"#64402e",
		"#9c6a42",
		"#cb9a62",
		"#e8c892",
		"#fdf2d8"
	],
	cat: [
		"#1c1922",
		"#443f49",
		"#736b70",
		"#9e958c",
		"#c8beac",
		"#f8f0e0"
	],
	horse: [
		"#211e2a",
		"#55515e",
		"#878289",
		"#b4aeac",
		"#d8d3ca",
		"#f8f3e8"
	],
	bull: [
		"#1f1016",
		"#54230f",
		"#8d3e12",
		"#bf5a16",
		"#dd8a48",
		"#f8e6cc"
	],
	longhorn: [
		"#2b2024",
		"#6d5a4c",
		"#a8937a",
		"#d8c8a8",
		"#efe5cc",
		"#fffaea"
	],
	goat: [
		"#2c2530",
		"#766c70",
		"#ada397",
		"#d4cab6",
		"#ece4d0",
		"#fffbec"
	],
	pig: [
		"#3c1c26",
		"#8c4a52",
		"#c07b7a",
		"#e3a69c",
		"#f4cabb",
		"#ffe8dc"
	],
	smilodon: [
		"#23151a",
		"#653c2c",
		"#9c673f",
		"#c68f58",
		"#e0b782",
		"#f9e8c6"
	],
	daeodon: [
		"#1b1317",
		"#41302e",
		"#6b5148",
		"#937467",
		"#b89a86",
		"#dcc4ac"
	],
	mammoth: [
		"#1b1015",
		"#43271f",
		"#6e452f",
		"#956642",
		"#ba8d60",
		"#ddbd90"
	],
	muskox: [
		"#150e13",
		"#2e2020",
		"#4b352d",
		"#6b4e3c",
		"#92714f",
		"#c7a77c"
	],
	buffalo: [
		"#110f17",
		"#231f28",
		"#38323b",
		"#504850",
		"#6f6466",
		"#988c86"
	],
	bighorn: [
		"#20161a",
		"#4e392f",
		"#7e5f49",
		"#a98767",
		"#ccaf8a",
		"#f6ecd8"
	],
	sable: [
		"#0e0c13",
		"#201920",
		"#382b2f",
		"#554341",
		"#7a625a",
		"#f6eee0"
	]
};
const at$2 = (v, a, b) => v >= a && v < b;
const spot$1 = (x, y, cell, r) => {
	const u = Math.floor(x / cell), w = Math.floor((y + u % 2 * cell / 2) / cell), k = Math.sin(u * 127.1 + w * 311.7) * 43758.5, a = k - Math.floor(k), b = a * 17 % 1, m = cell / 2 - r;
	const dx = x + .5 - (u + .5) * cell - (a - .5) * 2 * m, dy = y + .5 - (w + .5) * cell + u % 2 * cell / 2 - (b - .5) * 2 * m;
	return dx * dx + dy * dy < r * r * (.75 + a * .5);
};
const MARKS = {
	tiger: (x, y, v, t, n) => at$2((x + y * .35 + Math.sin(y * .45) * 1.4) / 8.5 % 1, 0, .34 - Math.max(0, n) * .2) && n < .5 && n > -.97 ? 0 : v,
	tigerLeg: (x, y, v, t, n) => t > .12 && t < .8 && at$2((t * 6 + Math.sin(x) * .08) % 1, 0, .28) ? 0 : v,
	tigerThigh: (x, y, v, t, n) => t < .3 ? n > -.86 && at$2((y + x * .3 + Math.sin(x * .4) * 1.2) / 7.5 % 1, 0, .34 - Math.max(0, n) * .2) ? 0 : v : MARKS.tigerLeg(x, y, v, t, n),
	bands: (x, y, v, t) => t > .92 || at$2(t * 7 % 1, .55, .95) ? 0 : v,
	rings: (x, y, v, t) => at$2(t * 9 % 1, 0, .24) ? Math.max(1, v - 1) : v,
	socks: (x, y, v, t, n) => t > .3 && t < .9 && n < .5 && at$2((y + x * .5) / 6 % 1, 0, .3) ? Math.max(1, v - 1) : v,
	wrinkles: (x, y, v, t) => at$2(t * 11 % 1, 0, .2) ? Math.max(1, v - 1) : v,
	spots: (x, y, v, t, n) => {
		const u = Math.floor(x / 7), w = Math.floor((y + u % 2 * 3) / 6), dx = x - u * 7 - 3, dy = y + u % 2 * 3 - w * 6 - 3;
		return n < .5 && dx * dx + dy * dy < 3.2 + (u * 7 + w * 3) % 3 ? 1 : v;
	},
	skunk: (x, y, v, t, n) => n < -.3 && n > -.86 ? 4 + (n > -.6 ? 1 : 0) : Math.min(v, 3),
	skunkTail: (x, y, v, t, n) => v >= 4 || v === 3 && (x * 3 + y * 5) % 11 < 6 || t > .93 ? 4 + (v >> 2) : Math.min(v, 2),
	sock: (x, y, v, t) => t > .5 + (x * 3 + y) % 5 * .02 ? Math.min(5, v + 1) : v,
	dark: (x, y, v) => Math.min(v, 3),
	shaggy: (x, y, v, t, n) => (x * 5 + (y >> 2) * 7) % 11 < 4 ? Math.max(1, v - 1) : v,
	dusky: (x, y, v, t, n) => t > .62 + (x * 3 + y) % 5 * .02 ? 1 : v,
	dusk: (x, y, v, t, n) => n > .35 ? Math.max(1, v - 1) : v,
	cheetah: (x, y, v, t, n) => n < .55 && n > -.95 && spot$1(x, y, 6, 1.35) ? 0 : v,
	dots: (x, y, v, t, n) => t < .8 && n > -.95 && spot$1(x, y, 6, 1.35) ? 0 : v,
	smudges: (x, y, v, t, n) => t < .85 && n > -.95 && spot$1(x, y, 7, 1.7) ? 1 : v,
	tailRings: (x, y, v, t) => t > .95 || at$2(t * 8 % 1, .6, .95) ? 1 : v,
	flecks: (x, y, v, t, n) => t < .88 && n < .6 && spot$1(x, y, 6, 1.4) ? Math.max(1, v - 2) : v,
	darkTip: (x, y, v, t) => t > .86 ? 1 : v,
	tip: (x, y, v, t) => t > .5 ? 0 : v,
	mantleNeck: (x, y, v, t, n) => {
		const m = n - .34 * (1 - t);
		return m < -.12 + Math.sin(x * .9) * .03 ? m < -.55 ? 5 : 4 : Math.min(v, 2);
	},
	creases: (x, y, v, t, n) => ((k) => at$2(k % 1, 0, .24) && (x + Math.floor(k) * 7) % 17 > 4)((y + Math.sin(x * .35) * 1.3 + 40) / 5.5) && n > -.9 ? Math.max(1, v - 1) : v,
	mantle: (x, y, v, t, n) => n < -.12 + x * 3 % 5 * .02 ? n < -.55 ? 5 : 4 : Math.min(v, 2),
	sash: (x, y, v, t, n) => at$2(n, .02 + x * 3 % 5 * .03, .36 + x * 5 % 7 * .03) && t > .04 ? 4 : Math.min(v, 3),
	folds: (x, y, v, t, n) => at$2(t, .2 + n * .05, .225 + n * .05) || at$2(t, .72 - n * .06, .745 - n * .06) ? 1 : v,
	patch: (x, y, v, t, n) => ((t - .3) / .3) ** 2 + ((n + .7) / .8) ** 2 < 1 + (x * 3 + y * 5) % 7 * .04 ? Math.max(1, v - 1) - (v > 3 ? 1 : 0) : v,
	mantled: (x, y, v, t, n) => n < -.42 + x * 5 % 7 * .03 - Math.max(0, t - .4) * 1.5 ? Math.min(5, v + 1) : (x * 5 + (y >> 2) * 7) % 11 < 4 ? Math.max(1, v - 1) : v,
	tabby: (x, y, v, t, n) => n < .45 && at$2((x + y * .3 + Math.sin(y * .5) * 1.2) / 7 % 1, 0, .34) ? 1 : v
};
const BODIES$1 = {
	tiger: {
		hip: [
			-32,
			-43,
			13
		],
		mid: [
			-5,
			-42,
			12.5
		],
		chest: [
			21,
			-45,
			16
		],
		leg: 1.22,
		belly: .5,
		fur: 0,
		paw: "cat"
	},
	bear: {
		hip: [
			-29,
			-42,
			18
		],
		mid: [
			-4,
			-45,
			18
		],
		chest: [
			19,
			-49,
			19.5
		],
		leg: 1.75,
		belly: 2,
		fur: 2,
		paw: "bear",
		hindX: -36,
		foreX: 21,
		shin: 1.15
	},
	elk: {
		hip: [
			-27,
			-62,
			12.5
		],
		mid: [
			-4,
			-61,
			11.5
		],
		chest: [
			19,
			-63,
			14
		],
		leg: .95,
		belly: .6,
		fur: .6,
		paw: "hoof",
		hindX: -33,
		foreX: 20,
		hock: [-5, -24],
		seg: [
			25,
			22,
			25,
			27
		],
		shin: .85
	},
	boar: {
		hip: [
			-25,
			-34,
			13
		],
		mid: [
			-4,
			-37,
			15.5
		],
		chest: [
			17,
			-39,
			17
		],
		leg: .86,
		belly: 2,
		fur: 2.4,
		paw: "hoof",
		hindX: -29,
		foreX: 19,
		hock: [-3, -12],
		seg: [
			15,
			13,
			14,
			13
		]
	},
	bison: {
		hip: [
			-32,
			-46,
			13.5
		],
		mid: [
			-8,
			-51,
			19
		],
		chest: [
			14,
			-57,
			25
		],
		leg: 1.05,
		belly: 2,
		fur: 1.4,
		paw: "hoof",
		hindX: -36,
		foreX: 17,
		hock: [-4, -16],
		seg: [
			20,
			18,
			20,
			20
		]
	},
	skunk: {
		hip: [
			-23,
			-26,
			10.5
		],
		mid: [
			-5,
			-27,
			9.5
		],
		chest: [
			13,
			-25,
			9
		],
		leg: .72,
		belly: 2,
		fur: 2.6,
		paw: "dog",
		hindX: -26,
		foreX: 15,
		hock: [-3, -9],
		seg: [
			12,
			11,
			9,
			9
		],
		edge: 0,
		farTone: 2,
		reach: [1.25, .6]
	},
	hyena: {
		hip: [
			-26,
			-37,
			11
		],
		mid: [
			-5,
			-44,
			12.5
		],
		chest: [
			19,
			-50,
			16
		],
		leg: 1.05,
		belly: .62,
		fur: 1.4,
		paw: "dog",
		hindX: -31,
		foreX: 21,
		seg: [
			17,
			15,
			20,
			19
		]
	},
	elephant: {
		hip: [
			-28,
			-61,
			24
		],
		mid: [
			-3,
			-62,
			26
		],
		chest: [
			22,
			-65,
			24
		],
		leg: 2.3,
		belly: 2,
		fur: 0,
		paw: "pad",
		hindX: -32,
		foreX: 24,
		hock: [0, -17],
		seg: [
			22,
			20,
			26,
			26
		],
		shin: 1.12,
		apart: 20,
		farTop: 2,
		edge: 0
	},
	capybara: {
		hip: [
			-22,
			-32,
			20.5
		],
		mid: [
			-4,
			-34,
			21.5
		],
		chest: [
			14,
			-34,
			20
		],
		leg: .95,
		belly: 2,
		fur: 1.2,
		paw: "dog",
		blunt: 1,
		reach: [1.2, .6],
		hindX: -24,
		foreX: 16,
		hock: [-2, -7],
		seg: [
			11,
			10,
			10,
			9
		],
		edge: 0
	},
	irishelk: {
		hip: [
			-29,
			-65,
			13.5
		],
		mid: [
			-5,
			-66,
			13.5
		],
		chest: [
			18,
			-69,
			17.5
		],
		leg: 1,
		belly: .62,
		fur: .8,
		paw: "hoof",
		hindX: -35,
		foreX: 20,
		hock: [-5, -25],
		seg: [
			27,
			23,
			28,
			28
		],
		shin: .85
	},
	moose: {
		hip: [
			-28,
			-68,
			14
		],
		mid: [
			-5,
			-71,
			16
		],
		chest: [
			17,
			-75,
			20.5
		],
		leg: 1.02,
		belly: 2,
		fur: 1.4,
		paw: "hoof",
		hindX: -31,
		foreX: 20,
		hock: [-2, -28],
		seg: [
			22,
			20,
			30,
			30
		],
		shin: .9
	},
	cougar: {
		hip: [
			-33,
			-45,
			12.5
		],
		mid: [
			-5,
			-42,
			11.5
		],
		chest: [
			20,
			-44,
			14.5
		],
		leg: 1.1,
		belly: .5,
		fur: 0,
		paw: "cat"
	},
	cheetah: {
		hip: [
			-31,
			-52,
			10.5
		],
		mid: [
			-6,
			-49,
			9.5
		],
		chest: [
			19,
			-52,
			14
		],
		leg: .88,
		belly: .45,
		fur: 0,
		paw: "cat",
		hock: [-5, -18],
		seg: [
			22,
			19,
			23,
			22
		]
	},
	snow: {
		hip: [
			-31,
			-42,
			13
		],
		mid: [
			-5,
			-41,
			13
		],
		chest: [
			20,
			-43,
			15
		],
		leg: 1.25,
		belly: .5,
		fur: 1.4,
		paw: "cat",
		hock: [-4, -14],
		seg: [
			18,
			16,
			16,
			16
		]
	},
	lynx: {
		hip: [
			-25,
			-46,
			13
		],
		mid: [
			-4,
			-43,
			12
		],
		chest: [
			17,
			-43,
			14
		],
		leg: 1.2,
		belly: .5,
		fur: 1.6,
		paw: "cat",
		hindX: -29,
		foreX: 18
	},
	polar: {
		hip: [
			-31,
			-44,
			19
		],
		mid: [
			-4,
			-45,
			18.5
		],
		chest: [
			20,
			-46,
			18
		],
		leg: 1.8,
		belly: 2,
		fur: 1.8,
		paw: "bear",
		hindX: -38,
		foreX: 22,
		shin: 1.15
	},
	wolverine: {
		hip: [
			-27,
			-31,
			14
		],
		mid: [
			-5,
			-34,
			13.5
		],
		chest: [
			16,
			-32,
			13.5
		],
		leg: 1.25,
		belly: 2,
		fur: 3,
		paw: "bear",
		reach: [1.3, .55],
		hindX: -30,
		foreX: 17,
		hock: [-3, -11],
		seg: [
			14,
			12,
			11,
			11
		],
		shin: 1.05
	},
	ratel: {
		hip: [
			-27,
			-27,
			12
		],
		mid: [
			-5,
			-28,
			12.5
		],
		chest: [
			17,
			-27,
			12.5
		],
		leg: 1.15,
		belly: 2,
		fur: 1.4,
		paw: "bear",
		reach: [1.35, .5],
		hindX: -29,
		foreX: 17,
		hock: [-3, -10],
		seg: [
			12,
			10,
			9,
			9
		],
		shin: 1
	},
	arctic: {
		hip: [
			-24,
			-34,
			9.5
		],
		mid: [
			-5,
			-35,
			8.5
		],
		chest: [
			15,
			-36,
			10.5
		],
		leg: .74,
		belly: .55,
		fur: 1.8,
		paw: "dog",
		hindX: -29,
		foreX: 17,
		hock: [-4, -12],
		seg: [
			15,
			13,
			13,
			13
		]
	},
	rhino: {
		hip: [
			-29,
			-49,
			20
		],
		mid: [
			-4,
			-50,
			22.5
		],
		chest: [
			21,
			-52,
			21.5
		],
		leg: 1.75,
		belly: 2,
		fur: 0,
		paw: "pad",
		hindX: -32,
		foreX: 23,
		hock: [0, -15],
		seg: [
			18,
			16,
			20,
			20
		],
		shin: 1.2,
		apart: 17,
		farTop: 2,
		edge: 0
	},
	dog: {
		hip: [
			-24,
			-42,
			11
		],
		mid: [
			-4,
			-41,
			10.5
		],
		chest: [
			16,
			-43,
			13.5
		],
		leg: .92,
		belly: .5,
		fur: 2.2,
		paw: "dog",
		claws: 1,
		apart: 16,
		edge: 0,
		hindX: -29,
		foreX: 18,
		hock: [-4, -13],
		seg: [
			17,
			15,
			15,
			15
		]
	},
	housecat: {
		hip: [
			-24,
			-37,
			11.5
		],
		mid: [
			-4,
			-36,
			10
		],
		chest: [
			16,
			-37,
			12
		],
		leg: .92,
		belly: .5,
		fur: 1,
		paw: "cat",
		claws: 1,
		hindX: -28,
		foreX: 17,
		hock: [-4, -13],
		seg: [
			16,
			14,
			14,
			14
		]
	},
	horse: {
		hip: [
			-30,
			-66,
			15.5
		],
		mid: [
			-5,
			-64,
			14
		],
		chest: [
			19,
			-66,
			16.5
		],
		leg: 1.02,
		belly: 2,
		fur: 0,
		paw: "hoof",
		hindX: -35,
		foreX: 21,
		hock: [-5, -25],
		seg: [
			27,
			23,
			27,
			28
		],
		shin: .9
	},
	bull: {
		hip: [
			-31,
			-50,
			16
		],
		mid: [
			-7,
			-50,
			19
		],
		chest: [
			17,
			-53,
			21.5
		],
		leg: 1.15,
		belly: 2,
		fur: 0,
		paw: "hoof",
		reach: [1.6, .55],
		hindX: -35,
		foreX: 19,
		hock: [-4, -17],
		seg: [
			21,
			19,
			20,
			20
		]
	},
	goat: {
		hip: [
			-24,
			-45,
			11.5
		],
		mid: [
			-4,
			-44,
			13
		],
		chest: [
			16,
			-46,
			14
		],
		leg: .84,
		belly: 2,
		fur: 2,
		paw: "hoof",
		reach: [1.45, .7],
		hindX: -28,
		foreX: 17,
		hock: [-4, -17],
		seg: [
			17,
			16,
			17,
			17
		]
	},
	pig: {
		hip: [
			-25,
			-34,
			16
		],
		mid: [
			-4,
			-34,
			17.5
		],
		chest: [
			17,
			-34,
			16.5
		],
		leg: .95,
		belly: 2,
		fur: 0,
		paw: "hoof",
		reach: [1.4, .4],
		hindX: -29,
		foreX: 18,
		hock: [-3, -11],
		seg: [
			14,
			12,
			12,
			11
		]
	},
	smilodon: {
		hip: [
			-29,
			-41,
			14
		],
		mid: [
			-5,
			-44,
			15
		],
		chest: [
			19,
			-48,
			20
		],
		leg: 1.5,
		belly: .58,
		fur: .8,
		paw: "cat",
		hindX: -33,
		foreX: 21
	},
	daeodon: {
		hip: [
			-29,
			-50,
			14.5
		],
		mid: [
			-7,
			-55,
			18
		],
		chest: [
			15,
			-62,
			23
		],
		leg: 1.1,
		belly: 2,
		fur: 1,
		paw: "hoof",
		hindX: -34,
		foreX: 18,
		hock: [-4, -18],
		seg: [
			21,
			19,
			23,
			23
		]
	},
	mammoth: {
		hip: [
			-30,
			-51,
			19.5
		],
		mid: [
			-6,
			-59,
			23
		],
		chest: [
			18,
			-68,
			26
		],
		leg: 2.05,
		belly: 2,
		fur: 6,
		neckFur: 6,
		paw: "pad",
		hindX: -32,
		foreX: 24,
		hock: [0, -17],
		seg: [
			21,
			19,
			27,
			27
		],
		shin: 1.12,
		apart: 20,
		farTop: 2,
		edge: 0
	},
	muskox: {
		hip: [
			-30,
			-46,
			17.5
		],
		mid: [
			-6,
			-49,
			20.5
		],
		chest: [
			17,
			-52,
			22.5
		],
		leg: .95,
		belly: 2,
		fur: 3.4,
		paw: "hoof",
		reach: [1.65, .5],
		hindX: -34,
		foreX: 19,
		hock: [-3, -15],
		seg: [
			20,
			17,
			19,
			19
		]
	},
	buffalo: {
		hip: [
			-32,
			-50,
			17
		],
		mid: [
			-7,
			-51,
			20.5
		],
		chest: [
			18,
			-54,
			22
		],
		leg: 1.2,
		belly: 2,
		fur: 0,
		paw: "hoof",
		reach: [1.6, .55],
		hindX: -36,
		foreX: 20,
		hock: [-4, -17],
		seg: [
			21,
			19,
			20,
			20
		]
	},
	bighorn: {
		hip: [
			-26,
			-49,
			13
		],
		mid: [
			-4,
			-48,
			14.5
		],
		chest: [
			18,
			-51,
			16.5
		],
		leg: .95,
		belly: .7,
		fur: 1.2,
		paw: "hoof",
		reach: [1.4, .75],
		hindX: -31,
		foreX: 19,
		hock: [-4, -18],
		seg: [
			19,
			17,
			19,
			19
		]
	},
	sable: {
		hip: [
			-29,
			-60,
			13.5
		],
		mid: [
			-5,
			-61,
			13.5
		],
		chest: [
			18,
			-64,
			16
		],
		leg: .95,
		belly: 2,
		fur: 0,
		paw: "hoof",
		hindX: -34,
		foreX: 20,
		hock: [-5, -24],
		seg: [
			25,
			22,
			26,
			26
		],
		shin: .88
	}
};
const EYES = {
	bead: [
		"..........",
		".KKKKKK...",
		"..KWWPK...",
		"..KWAPK...",
		"...KKK...."
	],
	hoof: [
		"..KKKKK...",
		".KKWAPKK..",
		"..KWWPK...",
		"...KKKK...",
		".........."
	],
	glossy: [
		"..KKKK....",
		".KWWPPK...",
		".KWWPPK...",
		".KWWWWK...",
		"..KKKK...."
	],
	sweet: [
		"..KKKK....",
		".KWWWWK...",
		".KWWPPK...",
		".KWWPPK...",
		".KWWWWK...",
		"..KKKK...."
	],
	sleepy: [
		"..........",
		".KKKKKK...",
		".KKWWPK...",
		"...KKK....",
		".........."
	],
	bright: [
		"..KKKK....",
		".KAAAAK...",
		".KAPWDK...",
		".KDPPDK...",
		"..KKKK...."
	],
	goat: [
		"..KKKKK...",
		".KAAAAAK..",
		".KPPPPDK..",
		"..KKKKK...",
		".........."
	],
	puppy: [
		"..KKKK....",
		".KWAPK....",
		".KWAPK....",
		"..KWWK....",
		".........."
	],
	kitty: [
		".KKKKK....",
		".KAAPAK...",
		".KAWPAK...",
		"..KAPAK...",
		"...KKK...."
	],
	puma: [
		".KKKKK....",
		".KKAWPK...",
		"..KAAPKK..",
		"...KKKK...",
		".........."
	],
	round: [
		"..KKKK....",
		".KWWAPK...",
		".KWAPPK...",
		".KAAPPK...",
		"..KKKK...."
	],
	doe: [
		"..KKKK....",
		".KPPWWK...",
		".KPPWWK...",
		".KPPPPK...",
		".KWPPPK...",
		"..KKKK...."
	],
	gentle: [
		"..KKKK....",
		".KWAPK....",
		".KWAPK....",
		"..KKK.....",
		".........."
	],
	saucer: [
		".KKKKKK...",
		"KKAPPPKK..",
		"KAPWWPPK..",
		"KAPWPPPK..",
		"KKAPPPKK..",
		".KKKKKK..."
	],
	billy: [
		"..KKKK....",
		".KDAAAK...",
		".KAPPPK...",
		".KAAWAK...",
		"..KKKK...."
	],
	button: [
		"..KKKK....",
		".KWWPK....",
		".KWWPK....",
		"..KKK.....",
		".........."
	],
	small: [
		"..........",
		"..KKKK....",
		"..KWPK....",
		"...KKK....",
		".........."
	]
};
const pts = (P, k) => P.map(([x, y, ...r]) => [
	x * k,
	y * k,
	...r
]);
const planes = (L, k) => L.map(([t, P]) => [t, pts(P, k)]);
const snout$1 = (D, k, from = 10) => {
	const far = (P) => P.map(([x, y, ...r]) => [
		x > from ? from + (x - from) * k : x,
		y,
		...r
	]);
	return {
		...D,
		shape: far(D.shape),
		planes: D.planes.map(([t, P]) => [t, far(P)]),
		headMark: D.headMark?.map(([t, P]) => [t, far(P)]),
		nose: far(D.nose),
		lip: far(D.lip),
		whiskers: far(D.whiskers || []),
		fangs: far(D.fangs),
		jaw: {
			...D.jaw,
			p: far(D.jaw.p),
			teeth: far(D.jaw.teeth)
		}
	};
};
const scaled = (D, k) => ({
	...D,
	neck: D.neck.map((r) => r * k),
	eye: D.eye.map((v) => v * k),
	shape: pts(D.shape, k),
	planes: planes(D.planes, k),
	nose: pts(D.nose, k),
	lip: pts(D.lip, k),
	lipY: D.lipY * k,
	fangs: pts(D.fangs, k),
	whiskers: D.whiskers && pts(D.whiskers, k),
	wrinkles: D.wrinkles && pts(D.wrinkles, k),
	headMark: D.headMark && planes(D.headMark, k),
	toothSize: (D.toothSize || 1) * k,
	jaw: {
		...D.jaw,
		at: D.jaw.at.map((v) => v * k),
		p: pts(D.jaw.p, k),
		teeth: pts(D.jaw.teeth, k)
	}
});
const PALM = [
	...[
		[
			-54,
			-40,
			-7,
			-3
		],
		[
			-51,
			-48,
			-7,
			-7
		],
		[
			-42,
			-54,
			-4,
			-8
		],
		[
			-32,
			-56,
			-2,
			-8
		],
		[
			-22,
			-53,
			1,
			-7
		]
	].map(([x, y, a, b]) => [4, [
		[x - 3, y + 3],
		[x + a, y + b],
		[x + 3, y + 1],
		[x + 2, y + 5]
	]]),
	[3, [
		[-5, -20],
		[-15, -20],
		[-30, -22],
		[-45, -29],
		[-56, -39],
		[-54, -47],
		[-44, -54],
		[-32, -57],
		[-20, -54],
		[-14, -45],
		[-7, -31]
	]],
	[4, [
		[-16, -36],
		[-34, -35],
		[-54, -41],
		[-53, -47],
		[-44, -53],
		[-32, -56],
		[-21, -53],
		[-15, -45]
	]],
	[2, [
		[-5, -20],
		[-15, -20],
		[-30, -22],
		[-45, -29],
		[-55, -38],
		[-38, -31],
		[-18, -26]
	]]
];
const antlers = (k, dx, dy, brow, wide = 1) => ({
	palm: {
		near: planes(PALM, k).map(([t, P]) => [t, P.map(([x, y]) => [x * wide + dx, y + dy])]),
		far: planes(PALM, k).map(([t, P]) => [t, P.map(([x, y]) => [-x * .84 * wide + dx + 5, y + dy])])
	},
	horns: [{
		ramp: "antler",
		shift: [4, -1],
		tubes: [[
			[
				dx + 1,
				-9,
				2.8
			],
			[
				dx - 4 * k * wide,
				dy - 16 * k,
				2.8
			],
			[
				dx - 11 * k * wide,
				dy - 26 * k,
				3.4
			]
		], brow],
		farTubes: [[
			[
				dx + 4,
				-10,
				2.6
			],
			[
				dx + 6 * k * wide,
				dy - 16 * k,
				2.8
			],
			[
				dx + 12 * k * wide,
				dy - 26 * k,
				3.2
			]
		]]
	}]
});
const TINES = [
	[
		[-66, -37],
		[-79, -42],
		[-90, -53]
	],
	[
		[-63, -42],
		[-74, -52],
		[-79, -65]
	],
	[
		[-54, -44],
		[-62, -56],
		[-63, -68]
	],
	[
		[-43, -43],
		[-48, -56],
		[-46, -67]
	],
	[
		[-32, -39],
		[-34, -51],
		[-29, -62]
	],
	[
		[-22, -33],
		[-21, -44],
		[-14, -54]
	],
	[
		[-46, -25],
		[-58, -26],
		[-70, -31]
	]
];
const tine = (P, w) => {
	const at = (u) => [0, 1].map((i) => (1 - u) ** 2 * P[0][i] + 2 * u * (1 - u) * P[1][i] + u * u * P[2][i]), L = [], R = [];
	for (let k = 0; k <= 8; k++) {
		const u = k / 8, [x, y] = at(u), [a, b] = at(Math.min(1, u + .05)), [c, d] = at(Math.max(0, u - .05)), m = Math.hypot(a - c, b - d) || 1, r = w * (1 - u) ** .7 + .5 + (w > 2 ? 5 * Math.max(0, 1 - u * 3.2) ** 2 : 0);
		L.push([x - (b - d) / m * r, y + (a - c) / m * r]);
		R.unshift([x + (b - d) / m * r, y - (a - c) / m * r]);
	}
	return [...L, ...R];
};
const rooted = ([a, b, c]) => [
	[a[0] + (-36 - a[0]) * .22, a[1] + (-29 - a[1]) * .3],
	b,
	c
];
const REGAL = [
	[3, [
		[-5, -20],
		[-18, -18],
		[-34, -19],
		[-50, -24],
		[-63, -32],
		[-70, -40],
		[-64, -44],
		[-59, -41],
		[-54, -47],
		[-48, -41],
		[-43, -46],
		[-37, -38],
		[-32, -41],
		[-27, -33],
		[-22, -35],
		[-15, -28],
		[-8, -25]
	]],
	[2, [
		[-5, -20],
		[-18, -18],
		[-34, -19],
		[-50, -24],
		[-63, -32],
		[-70, -40],
		[-58, -35],
		[-44, -28],
		[-28, -23]
	]],
	...TINES.map((P, i) => [3, tine(i < 6 ? rooted(P) : [
		[-26, -23],
		[-54, -24],
		P[2]
	], i < 6 ? 3 : 2)]),
	[4, [
		[-30, -31],
		[-44, -34],
		[-58, -40],
		[-54, -45],
		[-48, -40],
		[-43, -44],
		[-37, -37]
	]],
	...TINES.slice(0, 6).flatMap((P) => [[4, tine([
		P[0],
		P[1],
		P[2]
	].map(([x, y]) => [x - .8, y - .6]), 1.1)], [2, tine([
		[-14, -23],
		[(P[0][0] - 14) / 2, (P[0][1] - 23) / 2 + 3],
		[P[0][0] + 1, P[0][1] + 2]
	], .5)]])
];
const regal = (brow) => {
	return {
		...antlers(1, 0, 1, brow, 1.6),
		palm: {
			near: REGAL,
			far: REGAL.map(([t, P]) => [t, P.map(([x, y]) => [-x * .84 + 5, y + 1])])
		},
		tips: {
			near: TINES.map((P) => P[2]),
			far: TINES.map((P) => [-P[2][0] * .84 + 5, P[2][1] + 1])
		}
	};
};
const cat = {
	neck: [15.5, 12.5],
	at: [45, -63],
	eye: [9, -5],
	eyeMap: "lion",
	lip: [
		[26, 4],
		[20, 5],
		[13, 4],
		[9, 7],
		[6, 9]
	],
	fangs: [
		[
			23,
			7,
			3
		],
		[
			19,
			2,
			2
		],
		[
			16,
			2,
			2
		],
		[
			13,
			2,
			2
		]
	],
	lipY: 5,
	jaw: {
		at: [4, 9],
		rest: .1,
		tone: 5,
		p: [
			[-3, 0],
			[9, 0],
			[20, -1],
			[22, 2],
			[20, 6],
			[12, 8],
			[-1, 7]
		],
		teeth: [[
			18,
			6,
			3
		]]
	}
};
const roundEar = [[
	[-9, -9],
	[-10, -15],
	[-6, -18],
	[-1, -17],
	[1, -11]
], [
	[-7, -10],
	[-7, -14],
	[-4, -15],
	[-2, -11]
]];
const plainCat = {
	...cat,
	toothEdge: 1,
	shut: .8,
	jaw: {
		...cat.jaw,
		p: [
			[-3, 0],
			[9, 0],
			[18, -1],
			[20, 1],
			[18, 4],
			[11, 6],
			[-1, 6]
		]
	},
	earShape: roundEar,
	whiskers: [
		[17, 1],
		[20, 0],
		[19, 3]
	],
	shape: [
		[-13, -3],
		[-8, -12],
		[1, -14],
		[8, -12],
		[14, -9],
		[22, -8],
		[27, -6],
		[28, -1],
		[26, 4],
		[20, 5],
		[13, 4],
		[9, 7],
		[4, 12],
		[-5, 14],
		[-13, 7]
	],
	planes: [
		[4, [
			[-8, -12],
			[1, -14],
			[8, -12],
			[14, -9],
			[22, -8],
			[21, -5],
			[12, -6],
			[2, -9]
		]],
		[2, [
			[-13, 2],
			[-5, 4],
			[3, 7],
			[4, 12],
			[-5, 14],
			[-13, 7]
		]],
		[5, [
			[13, -1],
			[18, -3],
			[24, -3],
			[28, -1],
			[26, 4],
			[20, 5],
			[13, 4],
			[11, 2]
		]],
		[5, [
			[4, 5],
			[11, 2],
			[9, 7],
			[4, 11],
			[0, 11]
		]],
		[5, [
			[6, -10],
			[11, -9],
			[12, -7],
			[8, -7]
		]]
	],
	nose: [
		[22, -8],
		[27, -7],
		[28, -4],
		[25, -2],
		[22, -4]
	]
};
const ox = {
	neck: [21, 16],
	at: [41, -56],
	earGap: 4,
	eye: [8, -4],
	eyeMap: "hoof",
	flat: [22, 18],
	earShape: [[
		[-6, -7],
		[-17, -9],
		[-21, -5],
		[-16, 0],
		[-7, -1]
	], [
		[-8, -5],
		[-16, -7],
		[-17, -5],
		[-13, -2]
	]],
	shape: [
		[-14, -5],
		[-8, -14],
		[3, -15],
		[11, -11],
		[18, -5],
		[25, 0],
		[28, 5],
		[27, 11],
		[22, 13],
		[13, 11],
		[7, 13],
		[0, 16],
		[-8, 15],
		[-14, 7]
	],
	planes: [
		[4, [
			[-8, -14],
			[3, -15],
			[11, -11],
			[18, -5],
			[24, -1],
			[14, -3],
			[2, -9]
		]],
		[2, [
			[-14, 3],
			[-3, 6],
			[9, 7],
			[13, 11],
			[7, 13],
			[0, 16],
			[-8, 15],
			[-14, 8]
		]],
		[4, [
			[19, 3],
			[27, 3],
			[27, 11],
			[22, 13],
			[16, 11]
		]]
	],
	nose: [
		[22, -1],
		[27, 2],
		[28, 6],
		[25, 7],
		[22, 4]
	],
	lip: [
		[27, 10],
		[21, 11],
		[14, 10],
		[10, 11]
	],
	fangs: [[
		22,
		3,
		2
	]],
	lipY: 11,
	jaw: {
		at: [3, 12],
		rest: .05,
		tone: 2,
		p: [
			[-3, 0],
			[9, 0],
			[19, -1],
			[21, 1],
			[17, 4],
			[9, 6],
			[-1, 5]
		],
		teeth: [[
			17,
			2,
			2
		]]
	}
};
const ram = {
	neck: [13.5, 10],
	at: [39, -66],
	ear: "leaf",
	earGap: 4,
	eye: [5, -4],
	eyeMap: "goat",
	iris: ["#f0c04a", "#b07c28"],
	flat: [19, 15],
	earShape: [[
		[-6, -5],
		[-15, -7],
		[-19, -3],
		[-14, 1],
		[-6, 0]
	], [
		[-8, -4],
		[-14, -5],
		[-15, -3],
		[-12, -1]
	]],
	shape: [
		[-11, -2],
		[-8, -10],
		[0, -12],
		[7, -10],
		[15, -5],
		[21, -1],
		[24, 3],
		[23, 8],
		[18, 9],
		[11, 7],
		[6, 9],
		[1, 12],
		[-6, 12],
		[-11, 6]
	],
	planes: [
		[4, [
			[-8, -10],
			[0, -12],
			[7, -10],
			[15, -5],
			[20, -2],
			[12, -3],
			[2, -7]
		]],
		[2, [
			[-11, 2],
			[-1, 4],
			[8, 4],
			[11, 7],
			[6, 9],
			[1, 12],
			[-6, 12]
		]],
		[5, [
			[16, 1],
			[23, 2],
			[23, 7],
			[18, 9],
			[13, 7]
		]]
	],
	nose: [
		[20, -2],
		[24, 1],
		[24, 4],
		[21, 4],
		[20, 1]
	],
	lip: [
		[23, 7],
		[17, 8],
		[11, 7],
		[8, 8]
	],
	fangs: [[
		19,
		3,
		2
	]],
	lipY: 8,
	jaw: {
		at: [2, 9],
		rest: .06,
		tone: 3,
		p: [
			[-3, 0],
			[8, 0],
			[16, -1],
			[18, 1],
			[15, 4],
			[8, 5],
			[-1, 4]
		],
		teeth: [[
			14,
			2,
			2
		]]
	}
};
const HEADS = {
	tiger: {
		...cat,
		toothEdge: 1,
		shut: -.5,
		ear: "round",
		iris: ["#ffd84f", "#d3922a"],
		whiskers: [
			[17, 1],
			[20, 0],
			[19, 3]
		],
		shape: [
			[-13, -3],
			[-8, -12],
			[1, -14],
			[8, -12],
			[14, -9],
			[22, -8],
			[27, -6],
			[28, -1],
			[26, 4],
			[20, 5],
			[13, 4],
			[9, 7],
			[4, 12],
			[-1, 17],
			[-6, 13],
			[-11, 15],
			[-13, 7]
		],
		planes: [
			[4, [
				[-8, -12],
				[1, -14],
				[8, -12],
				[14, -9],
				[22, -8],
				[21, -5],
				[12, -6],
				[2, -9]
			]],
			[5, [
				[13, -1],
				[18, -3],
				[24, -3],
				[28, -1],
				[26, 4],
				[20, 5],
				[13, 4],
				[11, 2]
			]],
			[5, [
				[3, 1],
				[11, 0],
				[11, 4],
				[8, 7],
				[4, 11],
				[-1, 16],
				[-5, 12],
				[-10, 14],
				[-9, 8],
				[-2, 6]
			]],
			[5, [
				[5, -10],
				[11, -9],
				[12, -7],
				[7, -7]
			]]
		],
		headMark: [
			[0, [
				[-3, -14],
				[-1, -14],
				[1, -8],
				[-1, -8]
			]],
			[0, [
				[3, -14],
				[5, -13],
				[5, -9],
				[3, -9]
			]],
			[0, [
				[-10, -7],
				[-3, -4],
				[-3, -2],
				[-11, -5]
			]],
			[0, [
				[-12, 0],
				[-4, 1],
				[-4, 3],
				[-12, 3]
			]],
			[0, [
				[-11, 8],
				[-3, 6],
				[-2, 8],
				[-9, 11]
			]]
		],
		nose: [
			[22, -8],
			[27, -7],
			[28, -4],
			[25, -2],
			[22, -4]
		]
	},
	bear: {
		neck: [18, 14],
		at: [44, -56],
		ear: "round",
		earGap: 9,
		eye: [10, -5],
		eyeMap: "bead",
		iris: ["#8a5a2c", "#5a3820"],
		earShape: [[
			[-10, -10],
			[-12, -17],
			[-8, -21],
			[-2, -20],
			[0, -13]
		], [
			[-8, -12],
			[-9, -16],
			[-6, -18],
			[-3, -16],
			[-3, -12]
		]],
		shape: [
			[-14, -2],
			[-11, -12],
			[-3, -15],
			[5, -14],
			[10, -10],
			[13, -6],
			[22, -5],
			[27, -3],
			[27, 3],
			[22, 5],
			[14, 5],
			[9, 8],
			[5, 13],
			[-5, 15],
			[-14, 9]
		],
		planes: [
			[4, [
				[-11, -12],
				[-3, -15],
				[5, -14],
				[10, -10],
				[12, -7],
				[3, -9],
				[-6, -7]
			]],
			[2, [
				[-14, 2],
				[-5, 4],
				[5, 5],
				[9, 8],
				[5, 13],
				[-5, 15],
				[-14, 9]
			]],
			[5, [
				[12, -3],
				[18, -4],
				[25, -3],
				[27, 0],
				[26, 3],
				[21, 5],
				[14, 4],
				[11, 1]
			]]
		],
		nose: [
			[22, -7],
			[28, -6],
			[29, -3],
			[27, 0],
			[23, -2]
		],
		wrinkles: [[15, -3]],
		lip: [
			[26, 3],
			[21, 5],
			[14, 5],
			[9, 8]
		],
		fangs: [
			[
				23,
				7,
				3
			],
			[
				19,
				2,
				2
			],
			[
				16,
				2,
				2
			],
			[
				13,
				2,
				2
			]
		],
		lipY: 5,
		jaw: {
			at: [4, 9],
			rest: .1,
			tone: 3,
			p: [
				[-3, 0],
				[9, 0],
				[19, -1],
				[21, 2],
				[18, 5],
				[10, 7],
				[-1, 7]
			],
			teeth: [[
				17,
				6,
				3
			]]
		}
	},
	elk: {
		neck: [13, 8],
		at: [44, -95],
		ear: "leaf",
		earGap: 5,
		eye: [4, -4],
		eyeMap: "hoof",
		iris: ["#a8692c", "#6d3f1e"],
		flat: [23, 19],
		earShape: [[
			[-6, -7],
			[-17, -13],
			[-21, -11],
			[-16, -5],
			[-7, -2]
		], [
			[-8, -6],
			[-16, -11],
			[-17, -9],
			[-13, -6]
		]],
		shape: [
			[-9, -1],
			[-7, -8],
			[0, -11],
			[8, -8],
			[18, -4],
			[25, -2],
			[28, 1],
			[27, 5],
			[22, 6],
			[14, 5],
			[7, 7],
			[2, 10],
			[-6, 11],
			[-10, 6]
		],
		planes: [
			[4, [
				[-7, -8],
				[0, -11],
				[8, -8],
				[18, -4],
				[25, -2],
				[16, -2],
				[4, -6]
			]],
			[2, [
				[-9, 1],
				[0, 2],
				[10, 2],
				[14, 5],
				[7, 7],
				[2, 10],
				[-6, 11]
			]],
			[5, [
				[20, 1],
				[26, 1],
				[27, 4],
				[22, 6],
				[18, 5]
			]]
		],
		nose: [
			[24, -3],
			[28, -1],
			[29, 2],
			[26, 3],
			[24, 0]
		],
		lip: [
			[27, 5],
			[22, 6],
			[14, 5],
			[9, 7]
		],
		fangs: [[
			23,
			3,
			2
		]],
		lipY: 6,
		jaw: {
			at: [3, 7],
			rest: .06,
			tone: 3,
			p: [
				[-3, 0],
				[9, 0],
				[20, -1],
				[22, 1],
				[19, 4],
				[10, 5],
				[-1, 5]
			],
			teeth: [[
				18,
				2,
				2
			]]
		},
		horns: [{
			ramp: "antler",
			shift: [6, -1],
			tubes: [
				[
					[
						1,
						-9,
						2.8
					],
					[
						-6,
						-20,
						2.7
					],
					[
						-14,
						-34,
						2.4
					],
					[
						-14,
						-49,
						2
					],
					[
						-5,
						-60,
						1.1
					]
				],
				[
					[
						-1,
						-13,
						2
					],
					[
						9,
						-17,
						1.8
					],
					[
						17,
						-25,
						.9
					]
				],
				[
					[
						-7,
						-22,
						2
					],
					[
						3,
						-28,
						1.7
					],
					[
						11,
						-38,
						.9
					]
				],
				[
					[
						-13,
						-34,
						1.9
					],
					[
						-3,
						-41,
						1.5
					],
					[
						4,
						-51,
						.9
					]
				],
				[
					[
						-15,
						-46,
						1.7
					],
					[
						-22,
						-54,
						1.3
					],
					[
						-23,
						-62,
						.8
					]
				]
			]
		}]
	},
	boar: {
		neck: [17, 14],
		at: [36, -44],
		earGap: 5,
		eye: [6, -5],
		eyeMap: "bead",
		iris: ["#c0552c", "#7a2f1e"],
		earShape: [[
			[-9, -9],
			[-13, -22],
			[-5, -18],
			[0, -10]
		], [
			[-7, -10],
			[-10, -18],
			[-5, -15],
			[-3, -10]
		]],
		shape: [
			[-14, -4],
			[-9, -12],
			[0, -13],
			[9, -9],
			[19, -4],
			[30, -1],
			[33, 0],
			[33, 8],
			[29, 9],
			[20, 7],
			[12, 7],
			[7, 11],
			[0, 15],
			[-10, 14]
		],
		planes: [
			[4, [
				[-9, -12],
				[0, -13],
				[9, -9],
				[19, -4],
				[30, -1],
				[18, -1],
				[4, -6]
			]],
			[2, [
				[-14, 1],
				[-4, 4],
				[8, 4],
				[20, 5],
				[12, 7],
				[7, 11],
				[0, 15],
				[-10, 14]
			]],
			[5, [
				[-4, 4],
				[5, 3],
				[8, 6],
				[3, 10],
				[-3, 9]
			]]
		],
		nose: [
			[31, -2],
			[35, -1],
			[35, 8],
			[31, 8]
		],
		wrinkles: [[20, -3], [24, -2]],
		lip: [
			[30, 9],
			[20, 7],
			[12, 7],
			[8, 9]
		],
		fangs: [
			[
				26,
				4,
				2
			],
			[
				21,
				2,
				2
			],
			[
				18,
				2,
				2
			]
		],
		lipY: 7,
		jaw: {
			at: [5, 9],
			rest: .08,
			tone: 2,
			p: [
				[-4, 0],
				[9, 0],
				[21, -1],
				[23, 1],
				[20, 4],
				[10, 6],
				[-2, 6]
			],
			teeth: [[
				18,
				2,
				2
			]]
		},
		tusks: [[
			[
				20,
				9,
				2.1
			],
			[
				25,
				6.8,
				2.2
			],
			[
				27.4,
				2.4,
				2
			],
			[
				27.2,
				-2,
				1.6
			],
			[
				25.4,
				-6.4,
				.6
			]
		], [
			[
				14,
				8,
				1.8
			],
			[
				18,
				6,
				1.6
			],
			[
				19,
				1,
				.9
			]
		]]
	},
	bison: {
		neck: [23, 19],
		at: [40, -45],
		earGap: 4,
		eye: [7, 0],
		eyeMap: "bead",
		iris: ["#8a5a2c", "#5a3820"],
		flat: [19, 16],
		earShape: [[
			[-6, -4],
			[-16, -3],
			[-18, 1],
			[-8, 2]
		], [
			[-8, -2],
			[-14, -1],
			[-14, 0],
			[-8, 0]
		]],
		shape: [
			[-12, -8],
			[-4, -16],
			[6, -16],
			[13, -9],
			[18, 0],
			[23, 8],
			[24, 14],
			[19, 18],
			[11, 17],
			[4, 17],
			[-6, 16],
			[-13, 7]
		],
		planes: [
			[4, [
				[-4, -16],
				[6, -16],
				[13, -9],
				[18, 0],
				[11, -4],
				[3, -10]
			]],
			[2, [
				[-12, 4],
				[0, 8],
				[11, 13],
				[11, 17],
				[-6, 16]
			]],
			[3, [
				[14, 8],
				[22, 8],
				[24, 13],
				[19, 17],
				[13, 15]
			]]
		],
		nose: [
			[19, 7],
			[24, 8],
			[25, 12],
			[21, 13]
		],
		lip: [
			[23, 15],
			[17, 17],
			[11, 15]
		],
		fangs: [[
			19,
			3,
			2
		]],
		lipY: 16,
		jaw: {
			at: [2, 17],
			rest: .05,
			tone: 2,
			p: [
				[-3, -1],
				[8, 0],
				[16, -1],
				[18, 1],
				[14, 4],
				[6, 5],
				[-1, 4]
			],
			teeth: [[
				15,
				2,
				2
			]]
		},
		crown: [
			[
				-8,
				-10,
				8
			],
			[
				0,
				-17,
				9
			],
			[
				8,
				-14,
				6.5
			]
		],
		horns: [{
			ramp: "horn",
			shift: [0, 0],
			tubes: [[
				[
					-2,
					-9,
					3.8
				],
				[
					-9,
					-13,
					3.5
				],
				[
					-12,
					-21,
					2.6
				],
				[
					-8,
					-29,
					.9
				]
			]],
			farTubes: [[
				[
					8,
					-15,
					3.5
				],
				[
					15,
					-18,
					3
				],
				[
					19.5,
					-25,
					2.1
				],
				[
					19,
					-32,
					1.2
				],
				[
					16,
					-38,
					.3
				]
			]]
		}]
	},
	skunk: {
		tucked: 1,
		neck: [8.5, 7.5],
		at: [31, -31],
		earGap: 5,
		eye: [5, -3],
		eyeMap: "glossy",
		iris: ["#33283c", "#1c1526"],
		earShape: [[
			[-6, -8],
			[-7, -13],
			[-3, -15],
			[1, -11]
		], [
			[-4, -9],
			[-5, -12],
			[-2, -12]
		]],
		shape: [
			[-10, -2],
			[-6, -9],
			[1, -11],
			[7, -8],
			[14, -3],
			[20, 0],
			[21, 3],
			[16, 5],
			[8, 5],
			[4, 8],
			[-4, 10],
			[-10, 5]
		],
		planes: [[2, [
			[-10, 0],
			[2, 1],
			[8, 4],
			[4, 8],
			[-4, 10],
			[-10, 5]
		]]],
		headMark: [[5, [
			[-9, -8],
			[0, -11],
			[6, -9],
			[16, -3],
			[14, -1],
			[5, -6],
			[-8, -4]
		]]],
		nose: [
			[19, -1],
			[22, 0],
			[22, 3],
			[19, 3]
		],
		toothSize: .55,
		lip: [
			[19, 5],
			[14, 5],
			[8, 5],
			[5, 7]
		],
		fangs: [
			[
				16,
				3,
				2
			],
			[
				13,
				2,
				2
			],
			[
				10,
				2,
				2
			]
		],
		lipY: 4,
		jaw: {
			at: [3, 6],
			rest: .08,
			tone: 2,
			p: [
				[-3, 0],
				[6, 0],
				[12, -1],
				[13, 1],
				[10, 3],
				[4, 4],
				[-2, 4]
			],
			teeth: [[
				11,
				3,
				2
			]]
		}
	},
	hyena: {
		neck: [14, 10.5],
		at: [45, -67],
		earGap: 7,
		eye: [7, -4],
		eyeMap: "wolf",
		iris: ["#e0a040", "#96601e"],
		earShape: [[
			[-9, -8],
			[-13, -18],
			[-9, -24],
			[-3, -22],
			[1, -11]
		], [
			[-7, -10],
			[-9, -17],
			[-6, -20],
			[-3, -17],
			[-2, -11]
		]],
		shape: [
			[-12, -2],
			[-9, -10],
			[-1, -13],
			[7, -10],
			[12, -6],
			[20, -5],
			[25, -3],
			[26, 3],
			[22, 5],
			[14, 4],
			[9, 7],
			[5, 11],
			[-3, 13],
			[-12, 8]
		],
		planes: [
			[4, [
				[-9, -10],
				[-1, -13],
				[7, -10],
				[10, -7],
				[0, -8]
			]],
			[2, [
				[-12, 1],
				[0, 3],
				[9, 4],
				[9, 7],
				[5, 11],
				[-3, 13],
				[-12, 8]
			]],
			[1, [
				[13, -4],
				[20, -5],
				[25, -3],
				[26, 3],
				[22, 5],
				[14, 4],
				[11, 0]
			]]
		],
		nose: [
			[21, -6],
			[26, -5],
			[28, -2],
			[26, 1],
			[23, -1]
		],
		wrinkles: [[14, -4]],
		lip: [
			[26, 3],
			[22, 5],
			[14, 4],
			[9, 7]
		],
		fangs: [
			[
				22,
				6,
				3
			],
			[
				18,
				2,
				2
			],
			[
				15,
				3,
				2
			],
			[
				12,
				2,
				2
			]
		],
		lipY: 4,
		jaw: {
			at: [4, 8],
			rest: .1,
			tone: 1,
			p: [
				[-3, -1],
				[9, 0],
				[19, -1],
				[20, 1],
				[17, 5],
				[8, 7],
				[-1, 6]
			],
			teeth: [[
				17,
				5,
				2
			]]
		}
	},
	elephant: {
		neck: [22, 19],
		at: [46, -80],
		earOver: true,
		eye: [9, -4],
		eyeMap: "bead",
		iris: ["#a8743c", "#6b4522"],
		flat: [9, 8],
		earShape: [[
			[-3, -14],
			[-14, -20],
			[-26, -14],
			[-31, 2],
			[-25, 19],
			[-15, 25],
			[-7, 15],
			[-3, 2]
		], [
			[-6, -10],
			[-15, -15],
			[-24, -10],
			[-27, 2],
			[-22, 15],
			[-15, 19],
			[-10, 10],
			[-7, 0]
		]],
		earTone: 2,
		earPlanes: [
			[4, [
				[-3, -14],
				[-14, -20],
				[-26, -14],
				[-29, -6],
				[-23, -12],
				[-14, -16],
				[-5, -10]
			]],
			[1, [
				[-7, -8],
				[-10, -10],
				[-13, 0],
				[-12, 11],
				[-15, 17],
				[-9, 9],
				[-6, 1]
			]],
			[3, [
				[-24, -8],
				[-19, -11],
				[-17, -1],
				[-19, 12],
				[-23, 8],
				[-25, 1]
			]],
			[1, [
				[-17, -10],
				[-16, -10],
				[-15, 2],
				[-17, 13],
				[-16, 2]
			]],
			[4, [
				[-28, 6],
				[-25, 5],
				[-23, 14],
				[-17, 21],
				[-15, 25],
				[-25, 19]
			]]
		],
		shape: [
			[-14, -6],
			[-9, -18],
			[1, -22],
			[10, -19],
			[16, -10],
			[19, 0],
			[17, 9],
			[9, 13],
			[-4, 14],
			[-14, 8]
		],
		planes: [[4, [
			[-9, -18],
			[1, -22],
			[10, -19],
			[16, -10],
			[8, -12],
			[-2, -14]
		]], [2, [
			[-14, 3],
			[0, 6],
			[15, 9],
			[9, 13],
			[-4, 14],
			[-14, 8]
		]]],
		nose: [],
		lip: [
			[12, 12],
			[6, 13],
			[2, 12]
		],
		fangs: [[
			9,
			2,
			2
		]],
		lipY: 12,
		jaw: {
			at: [0, 13],
			rest: .05,
			tone: 2,
			p: [
				[-4, -1],
				[6, 0],
				[12, 0],
				[13, 2],
				[8, 5],
				[-2, 4]
			],
			teeth: [[
				9,
				2,
				2
			]]
		},
		trunk: [
			[
				13,
				8,
				7.5
			],
			[
				20,
				14,
				7
			],
			[
				24,
				26,
				5.6
			],
			[
				24,
				40,
				4.4
			],
			[
				31,
				49,
				3.6
			]
		],
		tusks: [[
			[
				13,
				9,
				3.2
			],
			[
				23,
				17,
				3
			],
			[
				34,
				17,
				2.2
			],
			[
				42,
				11,
				1
			]
		]]
	},
	capybara: {
		neck: [21, 17.5],
		bow: [-11, 3.5],
		flow: 1,
		at: [27, -56],
		earGap: 5,
		eye: [3, -7],
		eyeMap: "doe",
		iris: ["#3a2620", "#1c1218"],
		tucked: 1,
		flat: [25, 21],
		earShape: [[
			[-13, -13],
			[-14, -21],
			[-11, -26],
			[-6, -25.5],
			[-4, -18]
		], [
			[-11.5, -15],
			[-12, -20.5],
			[-10, -23.5],
			[-7.5, -22.5],
			[-6.5, -17]
		]],
		shape: [
			[-14, -3],
			[-13, -14],
			[-8, -20],
			[-1, -21.5],
			[6, -20],
			[14, -15.5],
			[22, -10],
			[27, -6.5],
			[29.5, -2],
			[29.5, 8],
			[27.5, 15],
			[22, 19],
			[12, 19],
			[4, 18],
			[-3, 17],
			[-10, 12],
			[-14, 5]
		],
		planes: [
			[4, [
				[-13, -14],
				[-8, -20],
				[-1, -21.5],
				[6, -20],
				[14, -15.5],
				[9, -13],
				[0, -16],
				[-9, -13]
			]],
			[5, [
				[-4, -20],
				[1, -20.6],
				[6, -19],
				[3, -17.6]
			]],
			[2, [
				[-14, 3],
				[-6, 9],
				[4, 13],
				[13, 14],
				[14, 19],
				[4, 18],
				[-3, 17],
				[-10, 12]
			]],
			[4, [
				[7, 3],
				[13, -1],
				[18, 0],
				[17, 9],
				[12, 11],
				[7, 8]
			]],
			[2, [
				[12, -14],
				[19, -11],
				[24, -7],
				[20, -4],
				[14, -8]
			]],
			[4, [
				[-1, -11],
				[6, -11.5],
				[9, -8],
				[7, -3],
				[0, -3],
				[-2, -7]
			]]
		],
		skin: ["capyNose", [
			[5, [
				[19, 4],
				[21, 0],
				[22, 8],
				[23, 17],
				[20, 18],
				[16, 16.6],
				[15, 13],
				[18, 10]
			]],
			[3, [
				[20, -7],
				[26, -6],
				[29.5, -2],
				[29.5, 8],
				[27.5, 15],
				[23.5, 18],
				[22, 10],
				[21, 3]
			]],
			[4, [
				[20, -7],
				[26, -6],
				[28.6, -2],
				[25, 0],
				[22, 3],
				[21, 8],
				[20.4, 1]
			]],
			[2, [
				[25, 1],
				[29.5, 0],
				[29.5, 8],
				[27.5, 15],
				[25, 14],
				[23.8, 7]
			]]
		]],
		nose: [
			[24.5, 2],
			[28.5, 1.5],
			[28.5, 4.5],
			[26, 5.5]
		],
		whiskers: [],
		lip: [
			[28, 13.5],
			[24, 15.5],
			[19, 17],
			[14, 16.5],
			[10.5, 14],
			[9, 10.5]
		],
		fangs: [
			[
				25,
				3,
				2
			],
			[
				20,
				2,
				2
			],
			[
				16,
				2,
				2
			]
		],
		lipY: 15,
		jaw: {
			at: [3, 16],
			rest: .04,
			tone: 2,
			p: [
				[-4, -1],
				[9, 0],
				[21, -1],
				[23, 1],
				[20, 3.6],
				[10, 4.4],
				[-2, 3]
			],
			teeth: [[
				21,
				2,
				2
			]]
		}
	},
	irishelk: {
		neck: [15, 9],
		flow: 1,
		at: [45, -92],
		ear: "leaf",
		earGap: 4,
		eye: [4, -4],
		eyeMap: "hoof",
		iris: ["#a8692c", "#6d3f1e"],
		flat: [23, 19],
		earShape: [[
			[-6, -5],
			[-17, -9],
			[-21, -6],
			[-16, -1],
			[-7, 0]
		], [
			[-8, -4],
			[-16, -7],
			[-17, -5],
			[-13, -2]
		]],
		shape: [
			[-10, -1],
			[-8, -9],
			[0, -12],
			[8, -9],
			[18, -5],
			[25, -3],
			[29, 1],
			[28, 6],
			[22, 7],
			[14, 6],
			[7, 8],
			[2, 11],
			[-6, 12],
			[-11, 6]
		],
		planes: [
			[4, [
				[-8, -9],
				[0, -12],
				[8, -9],
				[18, -5],
				[25, -3],
				[16, -3],
				[4, -7]
			]],
			[2, [
				[-10, 1],
				[0, 2],
				[10, 2],
				[14, 6],
				[7, 8],
				[2, 11],
				[-6, 12]
			]],
			[5, [
				[20, 1],
				[27, 1],
				[28, 5],
				[22, 7],
				[18, 6]
			]]
		],
		nose: [
			[24, -4],
			[29, -1],
			[30, 2],
			[27, 3],
			[24, 0]
		],
		lip: [
			[28, 6],
			[22, 7],
			[14, 6],
			[9, 8]
		],
		fangs: [[
			23,
			3,
			2
		]],
		lipY: 7,
		jaw: {
			at: [3, 8],
			rest: .06,
			tone: 3,
			p: [
				[-3, 0],
				[9, 0],
				[20, -1],
				[22, 1],
				[19, 4],
				[10, 5],
				[-1, 5]
			],
			teeth: [[
				18,
				2,
				2
			]]
		},
		...regal([
			[
				2,
				-13,
				2.2
			],
			[
				14,
				-18,
				2
			],
			[
				23,
				-29,
				.9
			]
		])
	},
	moose: {
		neck: [17, 12],
		flow: 1,
		at: [42, -82],
		ear: "leaf",
		earGap: 4,
		eye: [3, -4],
		eyeMap: "hoof",
		iris: ["#8a5a2c", "#54341c"],
		flat: [30, 24],
		earShape: [[
			[-7, -6],
			[-18, -11],
			[-22, -8],
			[-17, -2],
			[-8, -1]
		], [
			[-9, -5],
			[-17, -9],
			[-18, -7],
			[-14, -3]
		]],
		shape: [
			[-11, -2],
			[-8, -10],
			[0, -12],
			[8, -9],
			[17, -7],
			[26, -8],
			[33, -5],
			[37, 2],
			[37, 9],
			[32, 12],
			[25, 10],
			[16, 7],
			[8, 9],
			[2, 12],
			[-6, 13],
			[-12, 6]
		],
		planes: [
			[4, [
				[-8, -10],
				[0, -12],
				[8, -9],
				[17, -7],
				[26, -8],
				[33, -5],
				[24, -5],
				[4, -7]
			]],
			[2, [
				[-11, 1],
				[0, 3],
				[12, 3],
				[16, 7],
				[8, 9],
				[2, 12],
				[-6, 13]
			]],
			[4, [
				[27, 2],
				[35, 1],
				[36, 8],
				[32, 11],
				[26, 9]
			]]
		],
		nose: [
			[31, -3],
			[35, -1],
			[36, 2],
			[33, 2]
		],
		lip: [
			[36, 10],
			[31, 11],
			[24, 9],
			[16, 7],
			[10, 9]
		],
		fangs: [[
			29,
			3,
			2
		]],
		lipY: 10,
		jaw: {
			at: [3, 9],
			rest: .06,
			tone: 2,
			p: [
				[-3, 0],
				[9, 0],
				[23, 0],
				[25, 2],
				[21, 5],
				[10, 6],
				[-1, 5]
			],
			teeth: [[
				22,
				2,
				2
			]]
		},
		...antlers(.78, 0, -1, [
			[
				2,
				-13,
				2
			],
			[
				10,
				-17,
				1.8
			],
			[
				17,
				-24,
				.9
			]
		])
	},
	cougar: {
		...cat,
		neck: [13, 10.5],
		at: [46, -62],
		eye: [7, -5],
		eyeMap: "puma",
		iris: ["#e2c25a", "#94752c"],
		earGap: 7,
		shut: 3,
		toothSize: .8,
		toothEdge: 1,
		whiskers: [
			[14, 1],
			[16, 0],
			[16, 2]
		],
		earShape: [[
			[-8, -8],
			[-9, -14],
			[-6, -17],
			[-2, -16],
			[0, -11]
		], [
			[-6, -9],
			[-7, -13],
			[-5, -14.5],
			[-2, -11]
		]],
		shape: [
			[-12, -2],
			[-9, -10],
			[-2, -14],
			[5, -13.5],
			[10, -10.5],
			[14, -7.5],
			[19, -6],
			[22, -3.5],
			[22.5, 0],
			[21, 4],
			[16, 6],
			[11, 6.5],
			[7, 9],
			[2, 12],
			[-5, 13],
			[-12, 6]
		],
		planes: [
			[4, [
				[-9, -10],
				[-2, -14],
				[5, -13.5],
				[10, -10.5],
				[14, -7.5],
				[19, -6],
				[13, -5.5],
				[2, -9.5]
			]],
			[2, [
				[-12, 3],
				[-4, 5],
				[3, 7],
				[2, 12],
				[-5, 13],
				[-12, 6]
			]],
			[5, [
				[12, 0],
				[17, -2],
				[22, -1],
				[21, 4],
				[16, 6],
				[11, 6]
			]],
			[5, [
				[3, 7],
				[10, 6],
				[7, 9],
				[2, 12],
				[-1, 11]
			]],
			[5, [
				[5, -9.5],
				[10, -8.5],
				[11, -7],
				[7, -7.5]
			]]
		],
		headMark: [[1, [
			[11.5, -1],
			[14, -2.5],
			[14, 1],
			[12, 3]
		]]],
		nose: [
			[18, -6],
			[21.5, -4.5],
			[23, -2],
			[20.5, -1.5],
			[18.5, -3.5]
		],
		lip: [
			[21, 3],
			[17, 4],
			[12, 3.5],
			[9, 5]
		],
		fangs: [
			[
				19,
				6,
				3
			],
			[
				15,
				2,
				2
			],
			[
				12,
				2,
				2
			],
			[
				10,
				2,
				2
			]
		],
		lipY: 4,
		jaw: {
			at: [3, 8],
			rest: .08,
			tone: 5,
			p: [
				[-3, 0],
				[7, 0],
				[15, -1],
				[17, 1],
				[15, 4],
				[9, 5.5],
				[-1, 6]
			],
			teeth: [[
				15,
				5,
				3
			]]
		}
	},
	cheetah: {
		...scaled({
			...plainCat,
			headMark: [
				[0, [
					[12, -3],
					[14, -3],
					[15, 1],
					[13, 5],
					[11, 5],
					[13, 1]
				]],
				[1, [
					[-6, -8],
					[-4, -9],
					[-4, -7]
				]],
				[1, [
					[-1, -11],
					[1, -12],
					[1, -10]
				]],
				[1, [
					[-8, -2],
					[-6, -3],
					[-6, -1]
				]]
			]
		}, .74),
		at: [43, -76],
		neck: [11, 8.5],
		iris: ["#e39a3a", "#94591c"],
		earShape: [[
			[-7, -6],
			[-9, -11],
			[-6, -14],
			[-2, -13],
			[0, -9]
		], [
			[-6, -8],
			[-7, -11],
			[-5, -12],
			[-2, -9]
		]],
		earGap: 5
	},
	snow: {
		...scaled({
			...plainCat,
			headMark: [
				[1, [
					[-6, -9],
					[-4, -10],
					[-3, -7],
					[-5, -6]
				]],
				[1, [
					[0, -13],
					[2, -13],
					[2, -10],
					[0, -10]
				]],
				[1, [
					[-9, -2],
					[-6, -3],
					[-5, 0],
					[-8, 1]
				]],
				[1, [
					[-7, 5],
					[-4, 4],
					[-3, 7],
					[-6, 8]
				]],
				[1, [
					[4, -11],
					[6, -11],
					[5, -9]
				]]
			]
		}, .92),
		at: [44, -59],
		iris: ["#bfe0d8", "#6b9c96"],
		earShape: [[
			[-9, -8],
			[-10, -13],
			[-6, -16],
			[-1, -15],
			[1, -10]
		], [
			[-7, -9],
			[-7, -12],
			[-4, -13],
			[-2, -10]
		]]
	},
	lynx: {
		...scaled({
			...plainCat,
			headMark: [
				[5, [
					[-14, 3],
					[-17, 15],
					[-10, 13],
					[-9, 22],
					[-3, 15],
					[2, 19],
					[6, 8],
					[0, 4]
				]],
				[1, [
					[-13, 6],
					[-16, 13],
					[-12, 11]
				]],
				[1, [
					[-7, 9],
					[-8, 19],
					[-4, 13]
				]],
				[1, [
					[-1, 9],
					[1, 17],
					[3, 11]
				]],
				[1, [
					[-9, -5],
					[-2, -3],
					[-2, -2],
					[-9, -3]
				]]
			]
		}, .86),
		at: [41, -60],
		iris: ["#e6d06a", "#a08534"],
		earGap: 8,
		earShape: [[
			[-9, -7],
			[-11, -18],
			[-9, -20],
			[-5, -17],
			[1, -9]
		], [
			[-7, -9],
			[-8, -16],
			[-5, -14],
			[-2, -9]
		]],
		earPlanes: [[0, [
			[-11, -17],
			[-11.5, -24],
			[-9.6, -23],
			[-8, -18]
		]]]
	},
	polar: {
		neck: [17, 12.5],
		at: [47, -56],
		earGap: 7,
		eye: [8, -5],
		eyeMap: "bead",
		iris: ["#4a3a34", "#2a2026"],
		toothEdge: 1,
		shut: .8,
		earShape: [[
			[-9, -8],
			[-10, -13],
			[-7, -16],
			[-3, -15],
			[-1, -10]
		], [
			[-7, -9],
			[-8, -12],
			[-6, -13],
			[-3, -10]
		]],
		shape: [
			[-14, -2],
			[-10, -10],
			[-2, -13],
			[6, -12],
			[13, -8],
			[22, -6],
			[29, -4],
			[30, 2],
			[25, 5],
			[15, 5],
			[9, 8],
			[4, 12],
			[-5, 14],
			[-14, 9]
		],
		planes: [
			[4, [
				[-10, -10],
				[-2, -13],
				[6, -12],
				[13, -8],
				[22, -6],
				[12, -6],
				[-2, -8]
			]],
			[2, [
				[-14, 3],
				[-4, 5],
				[6, 6],
				[9, 8],
				[4, 12],
				[-5, 14],
				[-14, 9]
			]],
			[5, [
				[13, -3],
				[20, -4],
				[28, -3],
				[29, 1],
				[25, 4],
				[15, 4],
				[11, 1]
			]]
		],
		nose: [
			[25, -7],
			[30, -6],
			[31, -3],
			[29, -1],
			[26, -3]
		],
		lip: [
			[29, 3],
			[24, 5],
			[15, 5],
			[9, 8]
		],
		fangs: [
			[
				25,
				7,
				3
			],
			[
				21,
				2,
				2
			],
			[
				18,
				2,
				2
			],
			[
				15,
				2,
				2
			]
		],
		lipY: 5,
		jaw: {
			at: [5, 9],
			rest: .1,
			tone: 3,
			p: [
				[-3, 0],
				[9, 0],
				[20, -1],
				[22, 1],
				[18, 4],
				[10, 6],
				[-1, 6]
			],
			teeth: [[
				18,
				6,
				3
			]]
		}
	},
	wolverine: {
		neck: [12.5, 11],
		at: [36, -35],
		earGap: 6,
		eye: [7, -3],
		eyeMap: "bright",
		iris: ["#f0b04a", "#b06a24"],
		toothSize: .8,
		earShape: [[
			[-8, -7],
			[-9, -12],
			[-6, -14],
			[-2, -13],
			[0, -9]
		], [
			[-6, -8],
			[-7, -11],
			[-4, -12],
			[-2, -9]
		]],
		shape: [
			[-12, -2],
			[-8, -9],
			[0, -11],
			[8, -9],
			[14, -5],
			[21, -3],
			[24, 0],
			[23, 4],
			[17, 5],
			[11, 5],
			[6, 8],
			[2, 11],
			[-6, 12],
			[-12, 7]
		],
		planes: [
			[4, [
				[-8, -9],
				[0, -11],
				[8, -9],
				[13, -5],
				[5, -6],
				[1, -2],
				[3, 4],
				[6, 7],
				[-2, 9],
				[-9, 5],
				[-12, 0]
			]],
			[5, [
				[-6, -9],
				[0, -11],
				[8, -9],
				[12, -6],
				[4, -7],
				[-1, -4],
				[-3, 1],
				[-7, 0],
				[-9, -4]
			]],
			[2, [
				[-12, 4],
				[-3, 7],
				[5, 6],
				[2, 11],
				[-6, 12],
				[-12, 7]
			]],
			[1, [
				[4, -6],
				[10, -6],
				[12, -1],
				[10, 5],
				[5, 5],
				[2, -1]
			]],
			[2, [
				[11, -6],
				[14, -5],
				[21, -3],
				[24, 0],
				[23, 4],
				[17, 5],
				[11, 5],
				[10, 0]
			]],
			[3, [
				[12, -5],
				[20, -3],
				[22, -1],
				[13, -2]
			]]
		],
		nose: [
			[20, -5],
			[24, -4],
			[26, -1],
			[24, 1],
			[21, -1]
		],
		lip: [
			[23, 4],
			[17, 5],
			[11, 5],
			[7, 7]
		],
		fangs: [
			[
				20,
				5,
				3
			],
			[
				16,
				2,
				2
			],
			[
				13,
				2,
				2
			]
		],
		lipY: 4,
		jaw: {
			at: [3, 7],
			rest: .1,
			tone: 2,
			p: [
				[-3, -1],
				[8, 0],
				[16, -1],
				[18, 1],
				[15, 4],
				[7, 6],
				[-1, 5]
			],
			teeth: [[
				15,
				4,
				2
			]]
		}
	},
	ratel: {
		neck: [11, 9.5],
		at: [36, -30],
		earGap: 5,
		eye: [6, -1],
		eyeMap: "small",
		iris: ["#8a5a2c", "#4a2f1c"],
		earShape: [[
			[-6, -1],
			[-6, -4],
			[-3, -5],
			[-1, -3],
			[-2, 0]
		], [
			[-5, -1],
			[-5, -3],
			[-3, -3]
		]],
		earTone: 0,
		shape: [
			[-11, -3],
			[-7, -9],
			[1, -10],
			[8, -8],
			[15, -5],
			[21, -2],
			[23, 1],
			[22, 5],
			[16, 6],
			[10, 5],
			[5, 8],
			[-3, 10],
			[-11, 6]
		],
		planes: [[2, [
			[-11, 0],
			[2, -2],
			[10, -3],
			[21, -2],
			[23, 1],
			[22, 5],
			[16, 6],
			[10, 5],
			[5, 8],
			[-3, 10],
			[-11, 6]
		]]],
		headMark: [
			[4, [
				[-11, -3],
				[-7, -9],
				[1, -10],
				[8, -8],
				[12, -6],
				[9, -4],
				[2, -3],
				[-11, 0]
			]],
			[5, [
				[-7, -9],
				[1, -10],
				[8, -8],
				[2, -7],
				[-6, -6]
			]],
			[3, [
				[12, -3],
				[19, -1],
				[21, 1],
				[14, 0]
			]]
		],
		nose: [
			[20, -3],
			[24, -1],
			[24, 2],
			[21, 2]
		],
		lip: [
			[22, 5],
			[16, 6],
			[10, 5],
			[6, 7]
		],
		fangs: [
			[
				19,
				5,
				3
			],
			[
				15,
				2,
				2
			],
			[
				12,
				2,
				2
			]
		],
		lipY: 5,
		toothSize: .8,
		jaw: {
			at: [3, 7],
			rest: .09,
			tone: 2,
			p: [
				[-3, 0],
				[7, 0],
				[15, -1],
				[17, 1],
				[14, 4],
				[6, 5],
				[-2, 4]
			],
			teeth: [[
				14,
				3,
				2
			]]
		}
	},
	arctic: {
		neck: [9.5, 7.5],
		at: [32, -50],
		earGap: 6,
		eye: [4, -2],
		eyeMap: "puma",
		tucked: 1,
		gum: 6,
		iris: ["#f0b03c", "#a86a20"],
		toothSize: .5,
		toothEdge: 1,
		shut: 2.2,
		earShape: [[
			[-10, -4],
			[-13, -13],
			[-11, -19],
			[-6, -18],
			[0, -8]
		], [
			[-8, -7],
			[-11, -13],
			[-10, -16],
			[-6, -14],
			[-3, -8]
		]],
		shape: [
			[-11, 0],
			[-9, -7],
			[-3, -10],
			[3, -9],
			[7, -5.5],
			[12, -2],
			[18, -.4],
			[20, 1.6],
			[18.4, 3.8],
			[12, 5],
			[7, 6.4],
			[3, 9.6],
			[-2, 11],
			[-10, 16],
			[-9.5, 11],
			[-15, 9.5],
			[-11.5, 5]
		],
		planes: [
			[4, [
				[-9, -7],
				[-3, -10],
				[3, -9],
				[7, -5.5],
				[12, -2],
				[5, -2.4],
				[-2, -5]
			]],
			[2, [
				[-11.5, 3],
				[-5, 6],
				[-2, 11],
				[-10, 16],
				[-9.5, 11],
				[-15, 9.5]
			]],
			[5, [
				[-2, 4],
				[5, 1],
				[11, .6],
				[18, 2],
				[18.4, 3.8],
				[12, 5],
				[7, 6.4],
				[3, 9.6],
				[-2, 11],
				[-7, 12]
			]]
		],
		nose: [
			[17.4, -1.6],
			[20, -.8],
			[21, 1.2],
			[19, 2.2],
			[17.2, 1]
		],
		lip: [
			[19, 3.6],
			[12, 5],
			[7, 6.2],
			[4, 6]
		],
		fangs: [
			[
				16,
				4,
				2
			],
			[
				12,
				2,
				2
			],
			[
				9,
				2,
				2
			]
		],
		lipY: 4.4,
		jaw: {
			at: [2, 6],
			rest: .08,
			tone: 4,
			p: [
				[-3, -1],
				[5, 0],
				[12, -1],
				[14, .4],
				[10, 2.4],
				[4, 3.6],
				[-1, 3.6]
			],
			teeth: [[
				12,
				3,
				2
			]]
		}
	},
	rhino: {
		neck: [20, 17],
		at: [47, -64],
		ear: "leaf",
		earGap: 6,
		eye: [8, -3],
		eyeMap: "bead",
		iris: ["#6b4a2c", "#3e2a1c"],
		flat: [27, 22],
		earShape: [[
			[-8, -11],
			[-15, -19],
			[-14, -25],
			[-8, -23],
			[-2, -13]
		], [
			[-8, -13],
			[-13, -20],
			[-11, -22],
			[-5, -14]
		]],
		shape: [
			[-15, -7],
			[-9, -15],
			[0, -15],
			[8, -10],
			[16, -6],
			[25, -6],
			[32, -3],
			[35, 3],
			[34, 10],
			[29, 13],
			[20, 12],
			[11, 12],
			[5, 16],
			[-5, 18],
			[-15, 10]
		],
		planes: [
			[4, [
				[-9, -15],
				[0, -15],
				[8, -10],
				[16, -6],
				[25, -6],
				[15, -4],
				[2, -9]
			]],
			[2, [
				[-15, 3],
				[-3, 6],
				[10, 7],
				[20, 12],
				[11, 12],
				[5, 16],
				[-5, 18],
				[-15, 10]
			]],
			[4, [
				[26, 2],
				[33, 2],
				[33, 9],
				[29, 12],
				[24, 10]
			]]
		],
		nose: [
			[29, 1],
			[32, 1],
			[32, 4],
			[30, 4]
		],
		wrinkles: [[16, 0], [13, 1]],
		lip: [
			[33, 10],
			[28, 11],
			[20, 10],
			[14, 11]
		],
		fangs: [[
			27,
			3,
			2
		]],
		lipY: 12,
		jaw: {
			at: [4, 13],
			rest: .05,
			tone: 2,
			p: [
				[-4, -1],
				[9, 0],
				[22, -1],
				[24, 1],
				[20, 5],
				[9, 6],
				[-2, 5]
			],
			teeth: [[
				21,
				2,
				2
			]]
		},
		horns: [{
			ramp: "horn",
			shift: [0, 0],
			tubes: [[
				[
					16,
					-6,
					4
				],
				[
					18,
					-13,
					2.8
				],
				[
					18,
					-19,
					.9
				]
			], [
				[
					28,
					-4,
					5.4
				],
				[
					32,
					-13,
					4.4
				],
				[
					34,
					-24,
					2.9
				],
				[
					32,
					-35,
					.9
				]
			]]
		}]
	},
	dog: {
		neck: [11, 9.5],
		at: [38, -63],
		earGap: 8,
		eye: [7, -4],
		eyeMap: "puppy",
		iris: ["#b06a30", "#6e3f20"],
		toothSize: .7,
		shut: 3.4,
		tucked: 1,
		earShape: [[
			[-9, -8],
			[-7, -15],
			[-2, -17],
			[3, -13],
			[4, -6],
			[2, 2],
			[-2, 5],
			[-5, 1],
			[-5, -6]
		], [
			[-5, -11],
			[-2, -13],
			[1, -10],
			[1, -3],
			[-2, 2],
			[-3, -5]
		]],
		earTone: 1,
		earPlanes: [[2, [
			[-9, -8],
			[-7, -15],
			[-2, -17],
			[3, -13],
			[1, -11],
			[-3, -13],
			[-6, -9]
		]]],
		shape: [
			[-12, -2],
			[-10, -9],
			[-3, -13],
			[4, -13],
			[9, -9],
			[12, -5],
			[17, -5],
			[20.5, -3],
			[21.5, 2],
			[19, 5],
			[14, 5],
			[9, 6],
			[7, 11],
			[3, 10],
			[1, 15],
			[-4, 12],
			[-7, 16],
			[-10, 11],
			[-15, 11],
			[-14, 4]
		],
		planes: [
			[4, [
				[-10, -9],
				[-3, -13],
				[4, -13],
				[9, -9],
				[11, -6],
				[2, -8]
			]],
			[2, [
				[-12, 1],
				[-6, 2],
				[-3, 8],
				[-4, 12],
				[-7, 16],
				[-10, 11],
				[-15, 11]
			]],
			[5, [
				[9, -2],
				[14, -4],
				[19.5, -3],
				[21.5, 2],
				[19, 5],
				[14, 5],
				[9, 6],
				[7, 11],
				[3, 10],
				[1, 14],
				[-2, 9],
				[3, 3]
			]]
		],
		headMark: [[5, [
			[8, -10],
			[11, -8],
			[11, -7],
			[7, -8]
		]]],
		nose: [
			[17, -6],
			[21, -6],
			[22.4, -4],
			[21.4, -1.6],
			[18, -3]
		],
		lip: [
			[20.5, 4],
			[18, 5],
			[13, 4],
			[9, 5],
			[7, 4]
		],
		fangs: [
			[
				19,
				5,
				3
			],
			[
				15,
				2,
				2
			],
			[
				12,
				2,
				2
			]
		],
		lipY: 5,
		jaw: {
			at: [3, 7],
			rest: .1,
			tone: 4,
			p: [
				[-3, 0],
				[8, 0],
				[15, -1],
				[17, 1],
				[15, 4],
				[12, 3],
				[10, 7],
				[6, 5],
				[-1, 5]
			],
			teeth: [[
				14,
				4,
				2
			]]
		}
	},
	housecat: {
		...scaled({
			...plainCat,
			headMark: [
				[1, [
					[-4, -13],
					[-2, -14],
					[-1, -9],
					[-3, -9]
				]],
				[1, [
					[1, -14],
					[3, -13],
					[3, -9],
					[1, -9]
				]],
				[1, [
					[-9, 0],
					[0, 1],
					[0, 2.5],
					[-9, 2]
				]]
			]
		}, .84),
		neck: [10.5, 9],
		at: [36, -53],
		eyeMap: "kitty",
		iris: ["#b4cc62", "#7d9a3e"],
		earGap: 8,
		toothSize: .5,
		tucked: 1,
		shut: 4,
		earShape: [[
			[-9, -6],
			[-10, -18],
			[-8, -20],
			[1, -10]
		], [
			[-7, -8],
			[-8, -16],
			[-2, -10]
		]]
	},
	horse: {
		neck: [16, 10],
		flow: 1,
		slim: .92,
		at: [43, -94],
		earGap: 5,
		eye: [6, -4],
		eyeMap: "gentle",
		iris: ["#8a5a36", "#6b4026"],
		flat: [26, 22],
		earShape: [[
			[-7, -9],
			[-9, -18],
			[-6, -22],
			[-2, -17],
			[-1, -11]
		], [
			[-6, -11],
			[-7, -17],
			[-5, -18],
			[-3, -12]
		]],
		shape: [
			[-11, -2],
			[-8, -10],
			[0, -13],
			[8, -10],
			[18, -4],
			[27, 1],
			[31, 6],
			[30, 12],
			[25, 14],
			[18, 11],
			[12, 10],
			[7, 13],
			[1, 15],
			[-6, 14],
			[-12, 6]
		],
		planes: [
			[4, [
				[-8, -10],
				[0, -13],
				[8, -10],
				[18, -4],
				[26, 0],
				[16, -1],
				[3, -7]
			]],
			[2, [
				[-12, 3],
				[-1, 6],
				[9, 6],
				[18, 11],
				[12, 10],
				[7, 13],
				[1, 15],
				[-6, 14]
			]],
			[2, [
				[22, 4],
				[30, 5],
				[30, 12],
				[25, 14],
				[19, 11]
			]],
			[3, [
				[24, 5],
				[29, 6],
				[29, 9],
				[24, 9]
			]]
		],
		headMark: [[5, [
			[5, -11],
			[9, -9],
			[18, -4],
			[25, 0],
			[22, 1],
			[14, -3],
			[6, -8]
		]]],
		nose: [
			[26, 3],
			[29, 4],
			[29, 7],
			[27, 7]
		],
		lip: [
			[30, 11],
			[24, 12],
			[18, 10],
			[13, 11]
		],
		fangs: [[
			26,
			3,
			2
		]],
		lipY: 12,
		lock: [[2, [
			[-5, -11],
			[-3, -16],
			[2, -16],
			[8, -12.5],
			[13, -8],
			[17, -3],
			[11, -6.5],
			[9, -8.5],
			[6, -8.5],
			[3, -9.5],
			[0, -8.5],
			[-2, -10]
		]], [3, [
			[-2, -15],
			[2, -15],
			[8, -11.5],
			[12, -8],
			[6, -10.5],
			[1, -13]
		]]],
		jaw: {
			at: [3, 12],
			rest: .05,
			tone: 1,
			p: [
				[-3, -1],
				[9, -1],
				[21, 0],
				[23, 2],
				[19, 5],
				[10, 5],
				[-1, 4]
			],
			teeth: [[
				20,
				2,
				2
			]]
		}
	},
	bull: {
		...ox,
		iris: ["#c0442c", "#7a2418"],
		headMark: [[5, [
			[4, -14],
			[10, -11],
			[18, -5],
			[24, -1],
			[27, 4],
			[27, 11],
			[22, 13],
			[15, 10],
			[14, 1],
			[7, -8]
		]]],
		horns: [{
			ramp: "longhorn",
			shift: [0, 0],
			tubes: [[
				[
					0,
					-11,
					3.8
				],
				[
					-9,
					-15,
					3.7
				],
				[
					-22,
					-15,
					3.2
				],
				[
					-34,
					-20,
					2.4
				],
				[
					-41,
					-31,
					.8
				]
			]],
			farTubes: [[
				[
					8,
					-13,
					3.6
				],
				[
					17,
					-17,
					3.4
				],
				[
					29,
					-17,
					2.8
				],
				[
					39,
					-22,
					2.1
				],
				[
					45,
					-32,
					.8
				]
			]]
		}]
	},
	goat: {
		...ram,
		at: [36, -66],
		eye: [6, -3],
		eyeMap: "billy",
		iris: ["#ffc93c", "#c98a22"],
		earShape: [[
			[-5, -6],
			[-10, -8],
			[-17, -5],
			[-21, 1],
			[-16, 2],
			[-9, 0],
			[-5, -2]
		], [
			[-8, -5],
			[-13, -4],
			[-18, 0],
			[-13, -1],
			[-8, -2]
		]],
		earTone: 1,
		horns: [{
			ramp: "horn",
			shift: [5, -1],
			tubes: [[
				[
					0,
					-10,
					3
				],
				[
					-3,
					-20,
					2.7
				],
				[
					-11,
					-29,
					2.1
				],
				[
					-22,
					-32,
					.9
				]
			]]
		}]
	},
	pig: {
		neck: [16, 15],
		at: [36, -41],
		earGap: 6,
		eye: [6, -4],
		eyeMap: "button",
		iris: ["#6a4030", "#3e2420"],
		tucked: 1,
		shut: 3.4,
		flat: [18, 13],
		earShape: [[
			[-9, -9],
			[-9, -19],
			[-4, -21],
			[3, -15],
			[6, -7],
			[1, -8],
			[-3, -7]
		], [
			[-4, -9],
			[-3, -16],
			[1, -14],
			[4, -8]
		]],
		earTone: 2,
		shape: [
			[-14, -3],
			[-10, -12],
			[-1, -14],
			[8, -10],
			[13, -5],
			[20, -4],
			[25, -5],
			[26, 6],
			[20, 7],
			[13, 7],
			[8, 11],
			[1, 15],
			[-8, 15],
			[-14, 8]
		],
		planes: [
			[4, [
				[-10, -12],
				[-1, -14],
				[8, -10],
				[13, -5],
				[20, -4],
				[10, -4],
				[0, -8]
			]],
			[2, [
				[-14, 3],
				[-4, 5],
				[8, 6],
				[13, 7],
				[8, 11],
				[1, 15],
				[-8, 15]
			]],
			[4, [
				[-3, 3],
				[5, 2],
				[8, 6],
				[3, 10],
				[-3, 8]
			]],
			[4, [
				[22, -6],
				[25, -7.4],
				[28, -6],
				[29.4, -2],
				[29.4, 3],
				[28, 7],
				[25, 8.4],
				[22, 6.6]
			]],
			[5, [
				[25, -6],
				[27.4, -5],
				[28.4, -2],
				[26.6, -3.4]
			]]
		],
		headMark: [
			[1, [
				[25.4, -3],
				[27.2, -3],
				[27.2, .2],
				[25.4, .2]
			]],
			[1, [
				[25.6, 2.4],
				[27.4, 2.4],
				[27.4, 5.4],
				[25.6, 5.4]
			]],
			[2, [
				[20.6, -4.6],
				[22, -6],
				[22.4, 6.6],
				[21, 6]
			]]
		],
		nose: [],
		wrinkles: [[17, -3]],
		lip: [
			[24, 7],
			[18, 7],
			[12, 6],
			[8, 8]
		],
		fangs: [
			[
				20,
				4,
				2
			],
			[
				16,
				2,
				2
			],
			[
				13,
				2,
				2
			]
		],
		lipY: 7,
		jaw: {
			at: [4, 9],
			rest: .07,
			tone: 3,
			p: [
				[-4, 0],
				[8, 0],
				[16, -1],
				[18, 1],
				[15, 4],
				[8, 6],
				[-2, 6]
			],
			teeth: [[
				14,
				3,
				2
			]]
		}
	},
	smilodon: {
		...snout$1(scaled({
			...plainCat,
			headMark: [[1, [
				[12, -2],
				[15, -3],
				[14, 3],
				[11, 3]
			]]]
		}, 1.06), 1.28),
		at: [45, -64],
		neck: [18, 14],
		iris: ["#ffd05a", "#c98a2a"],
		underLip: 1,
		tucked: 1,
		farTusks: [[
			[
				29.5,
				3,
				2.4
			],
			[
				30.5,
				12,
				2.2
			],
			[
				29,
				20,
				1.6
			],
			[
				26,
				27,
				.5
			]
		]],
		tusks: [[
			[
				23.5,
				4,
				3
			],
			[
				24.5,
				14,
				2.8
			],
			[
				22.5,
				24,
				2
			],
			[
				18.5,
				32,
				.5
			]
		]]
	},
	daeodon: {
		neck: [22, 17],
		at: [40, -66],
		earGap: 5,
		eye: [6, -8],
		eyeMap: "bead",
		iris: ["#e0762c", "#9a4418"],
		toothEdge: 1,
		earShape: [[
			[-11, -10],
			[-15, -19],
			[-11, -22],
			[-5, -17],
			[-3, -12]
		], [
			[-10, -12],
			[-12, -18],
			[-8, -17],
			[-6, -13]
		]],
		shape: [
			[-16, -5],
			[-11, -13],
			[-2, -16],
			[7, -14],
			[14, -8],
			[25, -5],
			[36, -5],
			[41, -2],
			[42, 4],
			[37, 7],
			[28, 6],
			[19, 7],
			[14, 9],
			[12, 15],
			[7, 20],
			[3, 14],
			[-5, 17],
			[-14, 13]
		],
		planes: [
			[4, [
				[-11, -13],
				[-2, -16],
				[7, -14],
				[14, -8],
				[25, -5],
				[36, -5],
				[24, -3],
				[12, -4],
				[0, -10]
			]],
			[2, [
				[-16, 2],
				[-4, 5],
				[3, 14],
				[-5, 17],
				[-14, 13]
			]],
			[4, [
				[1, 1],
				[10, 0],
				[14, 4],
				[12, 14],
				[7, 19],
				[4, 12]
			]],
			[2, [
				[14, 1],
				[28, 1],
				[41, 1],
				[41, 4],
				[37, 7],
				[28, 6],
				[19, 7],
				[15, 8]
			]]
		],
		nose: [
			[37, -6],
			[42, -4],
			[44, 0],
			[41, 3],
			[38, -1]
		],
		wrinkles: [
			[25, -3],
			[29, -3],
			[21, -3]
		],
		lip: [
			[40, 5],
			[35, 7],
			[28, 6],
			[19, 7],
			[14, 9]
		],
		fangs: [
			[
				36,
				7,
				3
			],
			[
				31,
				3,
				2
			],
			[
				27,
				3,
				2
			]
		],
		lipY: 6,
		jaw: {
			at: [6, 11],
			rest: .06,
			tone: 2,
			p: [
				[-4, -1],
				[10, -1],
				[28, -3],
				[32, 0],
				[30, 6],
				[25, 8],
				[21, 4],
				[16, 6],
				[12, 11],
				[7, 7],
				[-2, 6]
			],
			teeth: [[
				28,
				6,
				3
			]]
		}
	},
	muskox: {
		...ox,
		at: [41, -50],
		neck: [22, 18],
		eye: [10, -3],
		iris: ["#8a5a2c", "#5a3820"],
		horns: [{
			ramp: "horn",
			shift: [0, 0],
			tubes: [[
				[
					6,
					-14,
					5
				],
				[
					-2,
					-15,
					6
				],
				[
					-10,
					-7,
					5
				],
				[
					-11,
					4,
					4.4
				],
				[
					-4,
					12,
					3.6
				],
				[
					6,
					12,
					2.9
				],
				[
					13,
					6,
					1.8
				],
				[
					14,
					2,
					.9
				]
			]],
			farTubes: [[[
				8,
				-15,
				4.4
			], [
				13,
				-13,
				3.6
			]]]
		}]
	},
	buffalo: {
		...ox,
		iris: ["#9a5a2c", "#5e341c"],
		earShape: [[
			[-6, -2],
			[-16, 1],
			[-21, 7],
			[-15, 9],
			[-6, 4]
		], [
			[-8, 0],
			[-15, 3],
			[-17, 6],
			[-12, 6]
		]],
		horns: [{
			ramp: "horn",
			shift: [0, 0],
			tubes: [[
				[
					8,
					-13,
					5
				],
				[
					1,
					-15,
					6.6
				],
				[
					-8,
					-12,
					5.4
				],
				[
					-15,
					-7,
					4
				],
				[
					-22,
					-12,
					3
				],
				[
					-22,
					-23,
					2.1
				],
				[
					-15,
					-30,
					.9
				]
			]],
			farTubes: [[
				[
					6,
					-15,
					5.5
				],
				[
					15,
					-14,
					4.4
				],
				[
					22,
					-11,
					3.4
				],
				[
					28,
					-17,
					2.5
				],
				[
					28,
					-26,
					1.7
				],
				[
					22,
					-32,
					.8
				]
			]]
		}]
	},
	bighorn: {
		...ram,
		at: [40, -70],
		neck: [16, 12],
		eye: [6, -4],
		eyeMap: "billy",
		earShape: [[
			[-4, -3],
			[-9, -7],
			[-16, -8],
			[-20, -5],
			[-15, -1],
			[-7, 1]
		], [
			[-8, -3],
			[-16, -5.5],
			[-16, -4.5],
			[-8, -2]
		]],
		earTone: 2,
		planes: [
			ram.planes[0],
			ram.planes[1],
			[5, [
				[15, -1],
				[23, 1],
				[24, 4],
				[22, 5.5],
				[17, 6.5],
				[12, 5.5]
			]]
		],
		jaw: {
			...ram.jaw,
			tone: 4
		},
		horns: [{
			ramp: "horn",
			shift: [0, 0],
			tubes: [[
				[
					3,
					-12,
					4.6
				],
				[
					-5,
					-18,
					5.6
				],
				[
					-16,
					-16,
					5.4
				],
				[
					-22,
					-5,
					4.7
				],
				[
					-17,
					6,
					3.8
				],
				[
					-7,
					9,
					2.8
				],
				[
					0,
					4,
					1
				]
			]],
			farTubes: [[
				[
					7,
					-12,
					4
				],
				[
					4,
					-19,
					4.6
				],
				[
					-6,
					-22,
					4.4
				],
				[
					-15,
					-20,
					3.6
				]
			]]
		}]
	},
	sable: {
		...ram,
		at: [41, -89],
		neck: [14, 8.6],
		flow: 1,
		slim: .92,
		eyeMap: "hoof",
		iris: ["#a8692c", "#6d3f1e"],
		headMark: [
			[5, [
				[3, -8],
				[8, -7],
				[16, -2],
				[21, 2],
				[17, 1],
				[9, -2]
			]],
			[5, [
				[-2, 3],
				[7, 3],
				[14, 7],
				[6, 9],
				[1, 11]
			]],
			[1, [
				[7, 0],
				[15, 2],
				[20, 4],
				[14, 5],
				[7, 3]
			]]
		],
		horns: [{
			ramp: "horn",
			shift: [8, -2],
			tubes: [[
				[
					1,
					-10,
					3.4
				],
				[
					-1,
					-24,
					3.2
				],
				[
					-9,
					-39,
					2.7
				],
				[
					-23,
					-50,
					2
				],
				[
					-40,
					-55,
					.9
				]
			]]
		}]
	}
};
const wool = (L, tone) => L.map(([x, y, n]) => [tone, [
	[x, y],
	[x + 2.4, y],
	[x - n * .16, y + n]
]]);
HEADS.mammoth = {
	...HEADS.elephant,
	at: [47, -76],
	neck: [23, 19],
	eye: [9, -2],
	earOver: true,
	earPlanes: [],
	earShape: [[
		[-5, -7],
		[-11, -10],
		[-16, -5],
		[-16, 4],
		[-12, 11],
		[-7, 6],
		[-5, -1]
	], [
		[-7, -4],
		[-11, -6],
		[-13, -2],
		[-13, 3],
		[-11, 6],
		[-8, 2]
	]],
	shape: [
		[-15, 4],
		[-16, -8],
		[-12, -18],
		[-6, -25],
		[1, -28],
		[8, -26],
		[12, -19],
		[13, -11],
		[17, -5],
		[19, 3],
		[17, 10],
		[9, 14],
		[-3, 16],
		[-12, 13]
	],
	planes: [
		[4, [
			[-12, -18],
			[-6, -25],
			[1, -28],
			[8, -26],
			[12, -19],
			[12, -12],
			[4, -17],
			[-5, -15]
		]],
		[2, [
			[-15, 4],
			[-4, 8],
			[9, 10],
			[17, 8],
			[17, 10],
			[9, 14],
			[-3, 16],
			[-12, 13]
		]],
		...wool([
			[
				-12,
				-14,
				9
			],
			[
				-8,
				-10,
				10
			],
			[
				-4,
				-13,
				9
			],
			[
				0,
				-9,
				8
			],
			[
				-13,
				0,
				9
			],
			[
				-3,
				0,
				9
			],
			[
				2,
				3,
				8
			],
			[
				-6,
				6,
				8
			]
		], 2),
		...wool([
			[
				-10,
				-17,
				8
			],
			[
				-6,
				-18,
				8
			],
			[
				-1,
				-17,
				7
			],
			[
				-11,
				-6,
				8
			],
			[
				-1,
				-4,
				7
			]
		], 4)
	],
	headMark: [...wool([
		[
			-9,
			-23,
			10
		],
		[
			-6,
			-26,
			12
		],
		[
			-2,
			-28,
			12
		],
		[
			2,
			-28,
			12
		],
		[
			5,
			-27,
			11
		],
		[
			8,
			-25,
			9
		]
	], 1), ...wool([
		[
			-7,
			-24,
			8
		],
		[
			-3,
			-27,
			9
		],
		[
			1,
			-27.4,
			9
		],
		[
			5,
			-26,
			8
		]
	], 2)],
	trunk: [
		[
			15,
			10,
			7.4
		],
		[
			22,
			18,
			7
		],
		[
			26,
			32,
			6
		],
		[
			25,
			47,
			4.9
		],
		[
			30,
			59,
			3.7
		]
	],
	farTusks: [[
		[
			20,
			9,
			3
		],
		[
			33,
			21,
			3.2
		],
		[
			46,
			22,
			2.8
		],
		[
			57,
			11,
			2.1
		],
		[
			59,
			-2,
			.9
		]
	]],
	tusks: [[
		[
			12,
			10,
			4
		],
		[
			19,
			26,
			4
		],
		[
			32,
			34,
			3.6
		],
		[
			47,
			30,
			2.9
		],
		[
			55,
			17,
			2.1
		],
		[
			53,
			5,
			.9
		]
	]]
};
const ANIMALS = {
	tiger: {
		name: "tiger",
		body: "tiger",
		head: "tiger",
		tail: "cat",
		coat: "tiger",
		mark: "tiger",
		neckMark: "tiger",
		legMark: "tigerLeg",
		hindMark: "tigerThigh",
		tailMark: "bands",
		size: 1.12
	},
	grizzly: {
		name: "grizzly",
		body: "bear",
		head: "bear",
		tail: "stub",
		coat: "bear",
		size: 1.4
	},
	hyena: {
		name: "hyena",
		body: "hyena",
		head: "hyena",
		tail: "brush",
		coat: "hyena",
		crest: "hyenaMane",
		mark: "spots",
		size: .95
	},
	elk: {
		name: "elk",
		body: "elk",
		head: "elk",
		tail: "stub",
		coat: "elk",
		tailCoat: "elk",
		neck: "elkNeck",
		face: "elkNeck",
		legCoat: "elkNeck",
		mane: "elkNeck",
		size: .88
	},
	boar: {
		name: "boar",
		body: "boar",
		head: "boar",
		tail: "cord",
		coat: "boar",
		mane: "hyenaDark",
		ridge: 9,
		crest: "hyenaDark",
		crestTop: [-2, -15],
		crestUp: 4
	},
	bison: {
		name: "bison",
		body: "bison",
		head: "bison",
		tail: "cord",
		coat: "bison",
		mane: "shag",
		neck: "shag",
		neckMark: "shaggy",
		face: "shag",
		beard: "shag",
		shag: [[
			[
				[
					2,
					-64,
					16
				],
				[
					16,
					-58,
					22
				],
				[
					22,
					-40,
					17
				],
				[
					20,
					-26,
					9
				]
			],
			"shag",
			4
		]],
		size: 1.38
	},
	skunk: {
		name: "skunk",
		body: "skunk",
		head: "skunk",
		tail: "plume",
		coat: "skunk",
		mark: "skunk",
		neckMark: "skunk",
		legMark: "dark",
		tailMark: "skunkTail"
	},
	elephant: {
		name: "elephant",
		body: "elephant",
		head: "elephant",
		tail: "cord",
		coat: "elephant",
		size: 1.6
	},
	capybara: {
		name: "capybara",
		body: "capybara",
		head: "capybara",
		tailShape: [],
		coat: "capy",
		pawCoat: "capyNose",
		legMark: "dusky",
		mark: "dusk",
		size: .86
	},
	irishelk: {
		name: "Irish elk",
		body: "irishelk",
		head: "irishelk",
		tail: "stub",
		coat: "irish",
		crest: "elkNeck",
		crestShade: 1,
		size: 1.3
	},
	moose: {
		name: "moose",
		body: "moose",
		head: "moose",
		tail: "stub",
		coat: "moose",
		legMark: "sock",
		beard: "moose",
		size: 1.3
	},
	cougar: {
		name: "cougar",
		body: "cougar",
		head: "cougar",
		tailShape: [
			[
				1,
				0,
				4
			],
			[
				-13,
				12,
				3.6,
				0,
				-10
			],
			[
				-27,
				14,
				3.4,
				0,
				-22
			],
			[
				-38,
				4,
				3.4,
				6,
				-34
			],
			[
				-39,
				-8,
				2.8,
				8,
				-36
			]
		],
		tailMark: "darkTip",
		coat: "cougar"
	},
	cheetah: {
		name: "cheetah",
		body: "cheetah",
		head: "cheetah",
		tailShape: [
			[
				1,
				0,
				3
			],
			[
				-14,
				11,
				2.7,
				0,
				-10
			],
			[
				-28,
				15,
				2.6,
				0,
				-22
			],
			[
				-39,
				8,
				2.6,
				6,
				-34
			],
			[
				-44,
				-4,
				2.2,
				8,
				-36
			]
		],
		tailMark: "bands",
		mark: "cheetah",
		neckMark: "dots",
		legMark: "dots",
		coat: "cheetah",
		size: .97
	},
	snowleopard: {
		name: "snow leopard",
		body: "snow",
		head: "snow",
		tailShape: [
			[
				1,
				0,
				5.5
			],
			[
				-15,
				14,
				6.2,
				0,
				-10
			],
			[
				-31,
				17,
				6.6,
				0,
				-22
			],
			[
				-44,
				7,
				6.8,
				6,
				-30
			],
			[
				-49,
				-11,
				6.4,
				8,
				-34
			],
			[
				-42,
				-24,
				4,
				10,
				-34
			]
		],
		tailFur: 1.6,
		tailMark: "tailRings",
		mark: "smudges",
		neckMark: "smudges",
		legMark: "smudges",
		coat: "snow",
		size: .95
	},
	lynx: {
		name: "lynx",
		body: "lynx",
		head: "lynx",
		tailShape: [
			[
				3,
				-1,
				4.5
			],
			[
				-5,
				3,
				4.5,
				0,
				-8
			],
			[
				-9,
				8,
				3.6,
				0,
				-12
			]
		],
		tailFur: 1.4,
		tailMark: "tip",
		mark: "flecks",
		neckMark: "flecks",
		legMark: "flecks",
		coat: "lynx",
		size: .9
	},
	polarbear: {
		name: "polar bear",
		body: "polar",
		head: "polar",
		tail: "stub",
		coat: "polar",
		size: 1.42
	},
	wolverine: {
		name: "wolverine",
		body: "wolverine",
		head: "wolverine",
		tailShape: [
			[
				2,
				0,
				5
			],
			[
				-10,
				7,
				7.5,
				0,
				-10
			],
			[
				-20,
				16,
				7.5,
				0,
				-20
			],
			[
				-26,
				27,
				1.5,
				3,
				-34
			]
		],
		tailFur: 3,
		tailMark: "dark",
		mark: "sash",
		neckMark: "dark",
		legMark: "dark",
		coat: "wolverine",
		size: .92
	},
	honeybadger: {
		name: "honey badger",
		body: "ratel",
		head: "ratel",
		tailShape: [
			[
				2,
				0,
				4
			],
			[
				-9,
				2,
				4.5,
				0,
				-10
			],
			[
				-18,
				8,
				4,
				0,
				-18
			],
			[
				-23,
				14,
				1,
				3,
				-24
			]
		],
		tailFur: 2.2,
		tailMark: "dark",
		mark: "mantle",
		neckMark: "mantleNeck",
		legMark: "dark",
		coat: "ratel",
		size: .95
	},
	arcticfox: {
		name: "Arctic fox",
		body: "arctic",
		head: "arctic",
		tailShape: [
			[
				3,
				0,
				3.4
			],
			[
				-9,
				4,
				6.4,
				0,
				-10
			],
			[
				-23,
				10,
				9.6,
				0,
				-22
			],
			[
				-37,
				13,
				8,
				2,
				-34
			],
			[
				-48,
				11,
				1.4,
				4,
				-42
			]
		],
		tailFur: 3,
		coat: "arctic",
		size: .9
	},
	rhino: {
		name: "rhino",
		body: "rhino",
		head: "rhino",
		tail: "cord",
		coat: "rhino",
		mark: "folds",
		legMark: "creases",
		size: 1.5
	},
	dog: {
		name: "dog",
		body: "dog",
		head: "dog",
		tailShape: [
			[
				4,
				1,
				4.5
			],
			[
				-6,
				-5,
				5
			],
			[
				-12,
				-17,
				5.6
			],
			[
				-5,
				-28,
				5.6,
				6,
				2
			],
			[
				5,
				-26,
				4.4,
				9,
				6
			],
			[
				6,
				-19,
				1.6,
				9,
				8
			]
		],
		tailFur: 2.4,
		coat: "dog",
		mark: "patch",
		size: .94
	},
	cat: {
		name: "cat",
		body: "housecat",
		head: "housecat",
		tailShape: [
			[
				2,
				0,
				3.6
			],
			[
				-11,
				3,
				3.3
			],
			[
				-20,
				-8,
				3.2,
				2,
				2
			],
			[
				-21,
				-24,
				3.2,
				5,
				2
			],
			[
				-14,
				-35,
				3,
				8,
				3
			],
			[
				-8,
				-33,
				1.8,
				8,
				5
			]
		],
		tailMark: "bands",
		mark: "tabby",
		neckMark: "tabby",
		legMark: "socks",
		coat: "cat",
		size: .84
	},
	horse: {
		name: "horse",
		body: "horse",
		head: "horse",
		tailShape: [
			[
				3,
				1,
				4
			],
			[
				-7,
				5,
				5,
				0,
				-8
			],
			[
				-13,
				20,
				6,
				-2,
				-20
			],
			[
				-15,
				36,
				5.4,
				-4,
				-32
			],
			[
				-19,
				48,
				1.4,
				-6,
				-42
			]
		],
		tailFur: 2,
		tailCoat: "hyenaDark",
		coat: "horse",
		mane: "hyenaDark",
		crest: "hyenaDark",
		crestAt: [
			.76,
			.86,
			.95
		],
		crestTop: [-9, -11],
		size: 1.12
	},
	bull: {
		name: "longhorn",
		body: "bull",
		head: "bull",
		tail: "cord",
		coat: "bull",
		mane: "bull",
		size: 1.25
	},
	goat: {
		name: "goat",
		body: "goat",
		head: "goat",
		tail: "stub",
		coat: "goat",
		beard: "goat",
		size: .9
	},
	pig: {
		name: "pig",
		body: "pig",
		head: "pig",
		tailShape: [
			[
				4,
				0,
				2.2
			],
			[
				-3,
				1,
				2
			],
			[
				-9,
				-4,
				1.9
			],
			[
				-7,
				-11,
				1.8,
				2
			],
			[
				-1,
				-10,
				1.6,
				2
			],
			[
				-2,
				-4,
				1.4,
				2
			],
			[
				-9,
				-1,
				1.3,
				2
			],
			[
				-15,
				-5,
				.8,
				3
			]
		],
		coat: "pig",
		size: .95
	},
	smilodon: {
		name: "sabertooth",
		body: "smilodon",
		head: "smilodon",
		tailShape: [
			[
				3,
				-1,
				5
			],
			[
				-6,
				4,
				5,
				0,
				-8
			],
			[
				-11,
				11,
				3.6,
				0,
				-12
			]
		],
		tailFur: 1.2,
		coat: "smilodon",
		size: 1.2
	},
	daeodon: {
		name: "hell pig",
		body: "daeodon",
		head: "daeodon",
		tail: "cord",
		coat: "daeodon",
		mane: "hyenaDark",
		crest: "hyenaDark",
		size: 1.3
	},
	muskox: {
		name: "musk ox",
		body: "muskox",
		head: "muskox",
		tail: "stub",
		coat: "muskox",
		neck: "muskox",
		neckMark: "shaggy",
		mark: "mantled",
		drape: [{
			line: [
				[-43, -42],
				[-22, -36],
				[2, -34],
				[26, -38]
			],
			n: 19,
			len: 16,
			w: 4.4,
			coat: "muskox",
			tones: [
				1,
				1,
				2
			]
		}, {
			line: [
				[-44, -50],
				[-22, -46],
				[2, -44],
				[28, -46]
			],
			n: 17,
			len: 16,
			w: 4.4,
			coat: "muskox",
			tones: [
				2,
				2,
				1
			]
		}],
		size: 1.25
	},
	buffalo: {
		name: "Cape buffalo",
		body: "buffalo",
		head: "buffalo",
		tail: "cord",
		coat: "buffalo",
		mane: "buffalo",
		size: 1.35
	},
	bighorn: {
		name: "bighorn ram",
		body: "bighorn",
		head: "bighorn",
		tail: "stub",
		coat: "bighorn",
		size: .95
	},
	sable: {
		name: "sable antelope",
		body: "sable",
		head: "sable",
		tail: "cord",
		coat: "sable",
		mane: "hyenaDark",
		crest: "hyenaDark",
		size: 1.02
	},
	mammoth: {
		name: "woolly mammoth",
		body: "mammoth",
		head: "mammoth",
		tail: "cord",
		coat: "mammoth",
		mane: "shag",
		neck: "mammoth",
		tufts: 1,
		mark: "strands",
		neckMark: "strands",
		legMark: "strands",
		hindMark: "shaggy",
		drape: [
			{
				line: [
					[-46, -38],
					[-24, -32],
					[2, -34],
					[26, -40]
				],
				n: 31,
				len: 25,
				w: 3.4,
				coat: "mammoth",
				tones: [
					1,
					1,
					2
				]
			},
			{
				line: [
					[-47, -48],
					[-24, -43],
					[2, -45],
					[30, -50]
				],
				n: 29,
				len: 22,
				w: 3.4,
				coat: "mammoth",
				tones: [
					2,
					1,
					2
				]
			},
			{
				line: [
					[-46, -58],
					[-24, -58],
					[2, -62],
					[30, -66]
				],
				n: 25,
				len: 18,
				w: 3.4,
				coat: "mammoth",
				tones: [
					2,
					2,
					1
				]
			},
			{
				line: [
					[-42, -58],
					[-24, -64],
					[2, -73],
					[26, -80]
				],
				n: 27,
				len: 15,
				w: 3.6,
				coat: "mammoth",
				tones: [
					3,
					2,
					3
				]
			}
		],
		size: 1.62
	}
};
// ../prototype5/animals-b.js
const COATS_B = {
	hippo: [
		"#21161f",
		"#4b3540",
		"#775962",
		"#9d7a7e",
		"#c29a97",
		"#e9c4b4"
	],
	zebra: [
		"#17131c",
		"#3b3541",
		"#a9a2a3",
		"#d9d2ca",
		"#efe8dc",
		"#fffaf0"
	],
	porcupine: [
		"#17111a",
		"#33262b",
		"#503d3c",
		"#70574e",
		"#957a68",
		"#c4ab92"
	],
	quill: [
		"#17111a",
		"#35272b",
		"#5f4c49",
		"#a08e7e",
		"#e2d6be",
		"#fcf6e6"
	],
	opossum: [
		"#1d1a26",
		"#474452",
		"#73707c",
		"#9c99a0",
		"#c4c1c0",
		"#ece8e0"
	],
	opossumFace: [
		"#2a222c",
		"#8b7f88",
		"#c3b9b8",
		"#e6ded6",
		"#f6f0e6",
		"#fffdf6"
	],
	pinkTail: [
		"#3a1c2a",
		"#8a4e58",
		"#bd7c7c",
		"#dea298",
		"#f2c6b6",
		"#ffe4d6"
	],
	wombat: [
		"#201719",
		"#4b3835",
		"#74594c",
		"#9a7b64",
		"#bd9e80",
		"#dfc6a4"
	],
	gorilla: [
		"#0c0b13",
		"#1c1a26",
		"#2f2c3b",
		"#484553",
		"#8b8a95",
		"#c3c2c6"
	],
	gorillaFace: [
		"#0c0b13",
		"#1c1a26",
		"#2f2c3b",
		"#484553",
		"#67616e",
		"#8d8690"
	],
	giganto: [
		"#24110f",
		"#5a2718",
		"#8f4220",
		"#bd622a",
		"#de8a42",
		"#f5b970"
	],
	gigantoFace: [
		"#1c1218",
		"#3b2a30",
		"#5f4848",
		"#836660",
		"#a68a7c",
		"#ccb29c"
	],
	anteater: [
		"#17131a",
		"#352d33",
		"#5b4e4f",
		"#84746c",
		"#b0a08e",
		"#f0e6d0"
	],
	armadillo: [
		"#231a1e",
		"#55433f",
		"#86695a",
		"#b08f74",
		"#d2b492",
		"#f0dcba"
	],
	spider: [
		"#170f14",
		"#33201f",
		"#573529",
		"#7f5137",
		"#a87450",
		"#d0a076"
	],
	spiderFace: [
		"#2a181c",
		"#6b4541",
		"#a37462",
		"#cb9c80",
		"#e6c2a2",
		"#f8e0c4"
	],
	giraffe: [
		"#2a171a",
		"#7c4326",
		"#a9632f",
		"#e0b878",
		"#f1d49a",
		"#fcebc4"
	],
	camel: [
		"#2a1a1b",
		"#6b472f",
		"#9c6f43",
		"#c6965c",
		"#e0b97e",
		"#f5dcae"
	],
	camelWool: [
		"#20131a",
		"#4a2e27",
		"#704a35",
		"#946747",
		"#b5875d",
		"#d4ab7e"
	],
	hare: [
		"#2c3044",
		"#77809a",
		"#adb6c8",
		"#d8dee4",
		"#f0f2f0",
		"#ffffff"
	],
	sloth: [
		"#1f1416",
		"#4a3029",
		"#74503c",
		"#9c7350",
		"#c09a6c",
		"#e2c698"
	]
};
const at$1 = (v, a, b) => v >= a && v < b;
const wave$1 = (y) => Math.sin(y * .5) * .05;
const noise = (u, w) => {
	const k = Math.sin(u * 127.1 + w * 311.7) * 43758.5;
	return k - Math.floor(k);
};
const hair = (x, y, w, len) => {
	const u = Math.floor((x + y * .3) / w);
	return noise(u, Math.floor((y + noise(u, 3) * 40) / len));
};
const patch = (x, y, cell, gap) => {
	const u = Math.floor(x / cell), w = Math.floor(y / cell);
	let a = 1e9, b = 1e9;
	for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) {
		const d = Math.hypot(x - (u + i + .2 + noise(u + i, w + k) * .6) * cell, y - (w + k + .2 + noise(w + k + 9, u + i) * .6) * cell);
		if (d < a) {
			b = a;
			a = d;
		} else if (d < b) b = d;
	}
	return b - a > gap;
};
const MARKS_B = {
	zebra: (x, y, v, t, n) => t < .02 ? at$1((n * 2.4 + 9.3) % 1, 0, .42) ? 0 : v : n < .72 && at$1((t * 7.5 + n * (.5 - t) * .9 + wave$1(y) + 9) % 1, .1, .5) ? 0 : v,
	zebraNeck: (x, y, v, t, n) => at$1((t * 4.6 + n * .16 + 9) % 1, .1, .52) ? 0 : v,
	zebraLeg: (x, y, v, t, n) => t < .03 ? at$1((n * 2.4 + 9.3) % 1, 0, .4) ? 0 : v : t < .92 && at$1((t * 7 + n * .1 + 9.75) % 1, 0, .42) ? 0 : v,
	zebraMane: (x, y, v, t) => at$1(t * 5.4 % 1, .1, .52) ? 0 : 4,
	grizzled: (x, y, v, t, n) => {
		const k = hair(x, y, 2, 5);
		return n < .5 && k > .84 ? Math.min(4, v + 1) : k < .1 ? Math.max(1, v - 1) : v;
	},
	bareTail: (x, y, v, t) => t < .16 ? 1 : at$1(t * 13 % 1, 0, .22) ? Math.max(1, v - 1) : v,
	silver: (x, y, v, t, n) => t < .6 + ((x * 73 ^ y * 151) >> 2 & 7) * .012 && n < .12 + x * 3 % 5 * .05 ? v > 2 ? n < -.6 ? 5 : 4 : v + 1 : Math.min(v, 3),
	silverHip: (x, y, v, t, n) => t < .2 + ((x * 73 ^ y * 151) >> 2 & 7) * .012 && n < .5 ? v > 2 ? n < -.5 ? 5 : 4 : v + 1 : Math.min(v, 3),
	black: (x, y, v) => Math.min(v, 3),
	strands: (x, y, v) => {
		const k = hair(x, y, 2, 11);
		return k < .24 ? Math.max(1, v - 1) : k > .9 ? Math.min(4, v + 1) : v;
	},
	shell: (x, y, v, t, n) => at$1(t, .3, .72) && at$1((t - .3) * 16 % 1, 0, .26) ? 1 : n > .3 ? Math.max(1, v - 1) : (t < .3 || t > .72) && x % 4 === 0 && y % 3 === 0 ? Math.max(1, v - 1) : v,
	shellTail: (x, y, v, t) => at$1(t * 8 % 1, 0, .28) ? 1 : v,
	giraffe: (x, y, v, t, n) => n < .78 && patch(x, y, 9.5, 1.9) ? v > 2 ? 2 : 1 : Math.max(v, 3),
	giraffeLeg: (x, y, v, t, n) => t < .62 && patch(x, y, 7.5, 1.9) ? v > 2 ? 2 : 1 : Math.max(v, 3)
};
const BODIES_B = {
	hippo: {
		hip: [
			-31,
			-41,
			21
		],
		mid: [
			-4,
			-40,
			23.5
		],
		chest: [
			23,
			-43,
			22
		],
		leg: 1.6,
		belly: .62,
		fur: 0,
		paw: "pad",
		hindX: -32,
		foreX: 24,
		hock: [0, -12],
		seg: [
			13,
			12,
			15,
			14
		],
		shin: 1.2,
		apart: 17,
		farTop: 2,
		edge: 0,
		reach: [1.5, .5]
	},
	zebra: {
		hip: [
			-29,
			-58,
			14.5
		],
		mid: [
			-5,
			-56,
			14
		],
		chest: [
			19,
			-59,
			15.5
		],
		leg: .98,
		belly: 2,
		fur: 0,
		paw: "hoof",
		hindX: -34,
		foreX: 20,
		hock: [-5, -22],
		seg: [
			22,
			20,
			23,
			24
		],
		shin: .88
	},
	porcupine: {
		hip: [
			-22,
			-24,
			14
		],
		mid: [
			-4,
			-26,
			14.5
		],
		chest: [
			15,
			-23,
			11.5
		],
		leg: 1,
		belly: 2,
		fur: 1.4,
		paw: "dog",
		reach: [1.35, .5],
		hindX: -23,
		foreX: 15,
		hock: [-3, -7],
		seg: [
			10,
			9,
			8,
			8
		],
		apart: 17,
		farTop: 2,
		edge: 0,
		quills: "quill"
	},
	opossum: {
		hip: [
			-23,
			-27,
			12.5
		],
		mid: [
			-5,
			-28,
			12.5
		],
		chest: [
			14,
			-26,
			11.5
		],
		leg: .9,
		belly: 2,
		fur: 2.4,
		paw: "dog",
		reach: [1.3, .55],
		hindX: -26,
		foreX: 15,
		hock: [-3, -9],
		seg: [
			12,
			11,
			10,
			9
		],
		apart: 17,
		farTop: 2,
		edge: 0
	},
	wombat: {
		hip: [
			-23,
			-27,
			16.5
		],
		mid: [
			-4,
			-28,
			17.5
		],
		chest: [
			15,
			-27,
			16
		],
		leg: 1.2,
		belly: 2,
		fur: 3,
		paw: "bear",
		reach: [1.3, .5],
		hindX: -26,
		foreX: 17,
		hock: [-2, -8],
		seg: [
			10,
			9,
			9,
			8
		],
		edge: 0
	},
	gorilla: {
		hip: [
			-25,
			-41,
			16
		],
		mid: [
			-4,
			-54,
			20
		],
		chest: [
			18,
			-64,
			24
		],
		leg: 1.4,
		belly: 2,
		fur: 1.8,
		paw: "ape",
		hindX: -29,
		foreX: 25,
		hock: [-1, -11],
		seg: [
			15,
			14,
			27,
			27
		],
		apart: 24,
		edge: 0,
		reach: [1.1, 1.1]
	},
	gigantopithecus: {
		hip: [
			-26,
			-43,
			18.5
		],
		mid: [
			-3,
			-55,
			23
		],
		chest: [
			21,
			-65,
			25
		],
		leg: 1.6,
		belly: 2,
		fur: 3.6,
		paw: "ape",
		hindX: -30,
		foreX: 30,
		hock: [-1, -12],
		seg: [
			16,
			15,
			27,
			27
		],
		apart: 18,
		edge: 0
	},
	anteater: {
		hip: [
			-27,
			-39,
			14
		],
		mid: [
			-4,
			-42,
			14
		],
		chest: [
			19,
			-42,
			14
		],
		leg: 1.2,
		belly: 2,
		fur: 2.2,
		paw: "bear",
		hindX: -31,
		foreX: 21,
		hock: [-3, -12],
		seg: [
			16,
			14,
			15,
			15
		]
	},
	armadillo: {
		hip: [
			-19,
			-21,
			11.5
		],
		mid: [
			-2,
			-23,
			12.5
		],
		chest: [
			15,
			-19,
			10.5
		],
		leg: .85,
		belly: 2,
		fur: 0,
		paw: "bear",
		reach: [1.35, .36],
		hindX: -19,
		foreX: 15,
		hock: [-2, -7],
		seg: [
			9,
			8,
			7,
			7
		],
		edge: 0,
		shell: 5
	},
	spidermonkey: {
		hip: [
			-19,
			-51,
			9.5
		],
		mid: [
			-4,
			-54,
			9
		],
		chest: [
			14,
			-57,
			11.5
		],
		leg: .8,
		belly: .6,
		fur: 1,
		paw: "hand",
		hindX: -27,
		foreX: 21,
		hock: [-1, -11],
		seg: [
			21,
			21,
			23,
			23
		],
		apart: 15
	},
	giraffe: {
		hip: [
			-25,
			-90,
			15
		],
		mid: [
			-4,
			-95,
			16
		],
		chest: [
			19,
			-101,
			18
		],
		leg: 1.12,
		belly: 2,
		fur: 0,
		paw: "hoof",
		hindX: -31,
		foreX: 21,
		hock: [-6, -36],
		seg: [
			31,
			28,
			44,
			44
		],
		shin: .88,
		apart: 15
	},
	camel: {
		hip: [
			-28,
			-65,
			14
		],
		mid: [
			-4,
			-65,
			14.5
		],
		chest: [
			19,
			-66,
			16
		],
		leg: 1,
		belly: 2,
		fur: .8,
		paw: "hoof",
		hindX: -34,
		foreX: 21,
		hock: [-5, -25],
		seg: [
			24,
			23,
			27,
			27
		],
		shin: .92,
		humps: [[
			-19,
			-18,
			12
		], [
			12,
			-19,
			12
		]]
	},
	hare: {
		hip: [
			-19,
			-29,
			15
		],
		mid: [
			-3,
			-30,
			13
		],
		chest: [
			13,
			-29,
			11
		],
		leg: .9,
		belly: 2,
		fur: 1.8,
		paw: "hare",
		reach: [1.3, .6],
		hindX: -14,
		foreX: 17,
		hock: [-12, -5],
		seg: [
			14,
			14,
			11,
			11
		],
		edge: 0,
		apart: 10
	},
	megatherium: {
		hip: [
			-27,
			-48,
			27
		],
		mid: [
			-3,
			-54,
			24
		],
		chest: [
			20,
			-57,
			20
		],
		leg: 2,
		belly: 2,
		fur: 3.4,
		paw: "sloth",
		hindX: -30,
		foreX: 26,
		hock: [0, -14],
		seg: [
			17,
			15,
			23,
			23
		],
		shin: 1.15,
		apart: 17,
		edge: 0
	}
};
const EYES_B = {
	dot: [
		"..KKKK....",
		".KWWPK....",
		".KWWPK....",
		"..KKKK....",
		".........."
	],
	deep: [
		".KKKKKK...",
		".KKKKKKK..",
		"..KWAPK...",
		"...KKK....",
		".........."
	],
	lash: [
		".K........",
		"..KKKKK...",
		".KKWAPK...",
		"...KWPK...",
		"....KK...."
	]
};
const locks = (L, tone) => L.map(([x, y, n]) => [tone, [
	[x, y],
	[x + 1.5, y],
	[x - n * .18, y + n]
]]);
const ape = {
	eye: [8, -4],
	eyeMap: "deep",
	iris: ["#c07a34", "#7a4418"],
	neck: [19, 15],
	earShape: [[
		[-7, -3],
		[-9, -7],
		[-6, -10],
		[-3, -8],
		[-4, -2]
	], [
		[-6, -4],
		[-7, -7],
		[-5, -8]
	]],
	shape: [
		[-13, 4],
		[-14, -8],
		[-10, -18],
		[-3, -23],
		[4, -19],
		[9, -11],
		[14, -9],
		[15, -5],
		[15, -1],
		[20, 2],
		[23, 7],
		[20, 11],
		[13, 12],
		[8, 15],
		[0, 17],
		[-8, 16]
	],
	planes: [
		[4, [
			[-10, -18],
			[-3, -23],
			[4, -19],
			[7, -13],
			[0, -16]
		]],
		[1, [
			[4, -9],
			[9, -11],
			[14, -9],
			[15, -5],
			[15, -1],
			[20, 2],
			[23, 7],
			[20, 11],
			[13, 12],
			[7, 10],
			[3, 2]
		]],
		[3, [
			[5, -9],
			[9, -11],
			[14, -9],
			[15, -7],
			[9, -8]
		]],
		[2, [
			[12, 0],
			[15, 0],
			[20, 3],
			[22, 7],
			[19, 10],
			[12, 10],
			[9, 6]
		]],
		[3, [
			[14, 2],
			[18, 3],
			[20, 6],
			[15, 5]
		]]
	],
	nose: [
		[16, 0],
		[20, 2],
		[20, 4],
		[16, 3]
	],
	lip: [
		[22, 9],
		[18, 10],
		[12, 10],
		[8, 9]
	],
	fangs: [
		[
			18,
			6,
			3
		],
		[
			14,
			2,
			2
		],
		[
			11,
			3,
			2
		]
	],
	lipY: 10,
	jaw: {
		at: [2, 11],
		rest: .1,
		tone: 2,
		p: [
			[-4, -1],
			[8, 0],
			[17, -1],
			[19, 2],
			[16, 7],
			[7, 9],
			[-3, 7]
		],
		teeth: [[
			16,
			5,
			3
		]]
	}
};
const HEADS_B = {
	hippo: {
		neck: [21, 18],
		at: [47, -47],
		earGap: 6,
		eye: [5, -9],
		eyeMap: "bead",
		iris: ["#8a5a34", "#54341f"],
		toothSize: 1.25,
		earShape: [[
			[-9, -11],
			[-12, -18],
			[-8, -23],
			[-2, -20],
			[-2, -12]
		], [
			[-8, -14],
			[-9, -18],
			[-6, -20],
			[-4, -14]
		]],
		shape: [
			[-15, -5],
			[-10, -13],
			[-1, -15],
			[3, -17],
			[9, -15],
			[14, -9],
			[22, -7],
			[31, -11],
			[39, -10],
			[44, -4],
			[45, 7],
			[40, 13],
			[30, 13],
			[20, 10],
			[11, 11],
			[3, 15],
			[-7, 16],
			[-15, 10]
		],
		planes: [
			[4, [
				[-10, -13],
				[-1, -15],
				[3, -17],
				[9, -15],
				[14, -9],
				[22, -7],
				[31, -11],
				[39, -10],
				[41, -6],
				[31, -7],
				[20, -3],
				[8, -6],
				[-2, -9]
			]],
			[2, [
				[-15, 3],
				[-2, 5],
				[12, 5],
				[22, 6],
				[30, 13],
				[20, 10],
				[11, 11],
				[3, 15],
				[-7, 16],
				[-15, 10]
			]],
			[4, [
				[31, 1],
				[41, 0],
				[44, 6],
				[40, 11],
				[31, 11]
			]]
		],
		headMark: [
			[1, [
				[25, 1],
				[26.4, 1],
				[26.4, 2.4],
				[25, 2.4]
			]],
			[1, [
				[29, 4],
				[30.4, 4],
				[30.4, 5.4],
				[29, 5.4]
			]],
			[1, [
				[34, 4],
				[35.4, 4],
				[35.4, 5.4],
				[34, 5.4]
			]]
		],
		nose: [
			[33, -9],
			[37, -8],
			[37, -6],
			[34, -6]
		],
		lip: [
			[44, 8],
			[39, 12],
			[30, 12],
			[20, 9],
			[13, 9]
		],
		fangs: [
			[
				38,
				6,
				4
			],
			[
				33,
				2,
				2
			],
			[
				30,
				3,
				3
			]
		],
		lipY: 11,
		jaw: {
			at: [4, 12],
			rest: .14,
			tone: 2,
			p: [
				[-5, -2],
				[10, 0],
				[24, -1],
				[34, -2],
				[37, 1],
				[36, 6],
				[27, 8],
				[10, 8],
				[-3, 6]
			],
			teeth: [[
				33,
				8,
				4
			]]
		}
	},
	zebra: {
		neck: [12.6, 8],
		flow: 1,
		slim: .9,
		at: [46, -89],
		earGap: 4,
		eye: [4, -4],
		eyeMap: "bead",
		iris: ["#5a3a28", "#33211a"],
		flat: [26, 21],
		comb: {
			coat: "zebra",
			r: 4.6,
			mark: "zebraMane"
		},
		earShape: [[
			[-7, -8],
			[-9, -18],
			[-6, -23],
			[-2, -18],
			[0, -10]
		], [
			[-6, -10],
			[-7, -17],
			[-5, -19],
			[-3, -11]
		]],
		earPlanes: [[0, [
			[-9, -18],
			[-6, -23],
			[-2, -18]
		]]],
		shape: [
			[-10, -1],
			[-7, -10],
			[0, -12],
			[8, -9],
			[17, -5],
			[25, 0],
			[30, 4],
			[31, 9],
			[27, 12],
			[18, 10],
			[11, 11],
			[5, 14],
			[-4, 14],
			[-11, 7]
		],
		planes: [[2, [
			[-10, 3],
			[0, 6],
			[12, 6],
			[18, 10],
			[11, 11],
			[5, 14],
			[-4, 14],
			[-11, 7]
		]]],
		headMark: [
			[0, [
				[-9, -5],
				[-4, -5],
				[-3, -3],
				[-10, -2]
			]],
			[0, [
				[-10, 1],
				[-2, 1],
				[1, 3],
				[-10, 4]
			]],
			[0, [
				[-9, 7],
				[0, 6],
				[4, 8],
				[-7, 10]
			]],
			[0, [
				[1, -12],
				[4, -11],
				[5, -8],
				[3, -8]
			]],
			[0, [
				[7, -9],
				[10, -8],
				[11, -1],
				[9, 1],
				[9, -5]
			]],
			[0, [
				[13, -7],
				[15, -6],
				[16, 1],
				[14, 5],
				[14, -1]
			]],
			[0, [
				[7, 3],
				[9, 3],
				[9, 10],
				[6, 12]
			]],
			[1, [
				[21, -2],
				[25, 0],
				[30, 4],
				[31, 9],
				[27, 12],
				[20, 10],
				[19, 4]
			]]
		],
		nose: [
			[26, 3],
			[28, 4],
			[28, 6],
			[26, 5]
		],
		lip: [
			[30, 9],
			[25, 10],
			[18, 8],
			[13, 8]
		],
		fangs: [[
			25,
			3,
			2
		]],
		lipY: 10,
		jaw: {
			at: [4, 10],
			rest: .06,
			tone: 1,
			p: [
				[-3, 0],
				[9, 0],
				[21, -1],
				[23, 2],
				[19, 5],
				[9, 6],
				[-1, 5]
			],
			teeth: [[
				19,
				2,
				2
			]]
		}
	},
	porcupine: {
		neck: [11, 9.5],
		at: [28, -27],
		earGap: 5,
		eye: [6, -2],
		eyeMap: "dot",
		iris: ["#33283c", "#1c1526"],
		flat: [16, 12],
		earShape: [[
			[-6, -4],
			[-8, -8],
			[-5, -10],
			[-2, -8],
			[-2, -4]
		], [
			[-5, -5],
			[-6, -7],
			[-4, -8]
		]],
		shape: [
			[-10, -2],
			[-8, -8],
			[-1, -10],
			[6, -9],
			[12, -7],
			[17, -5],
			[19, -1],
			[19, 4],
			[15, 6],
			[8, 6],
			[4, 9],
			[-4, 10],
			[-10, 6]
		],
		planes: [
			[4, [
				[-8, -8],
				[-1, -10],
				[6, -9],
				[12, -7],
				[9, -6],
				[0, -7]
			]],
			[2, [
				[-10, 1],
				[2, 3],
				[8, 6],
				[4, 9],
				[-4, 10],
				[-10, 6]
			]],
			[5, [
				[12, -3],
				[17, -3],
				[19, 0],
				[19, 4],
				[15, 6],
				[11, 4]
			]]
		],
		bristles: [
			[
				-8,
				-6,
				-9,
				-8,
				1.4
			],
			[
				-5,
				-8,
				-9,
				-10,
				1.4
			],
			[
				-2,
				-9,
				-8,
				-10,
				1.4
			],
			[
				1,
				-9.5,
				-6,
				-9,
				1.3
			],
			[
				-9,
				-3,
				-9,
				-5,
				1.4
			]
		],
		nose: [
			[16, -6],
			[19, -5],
			[21, -2],
			[19, 0],
			[16, -2]
		],
		whiskers: [
			[13, 1],
			[15, 2],
			[12, 3]
		],
		lip: [
			[18, 3],
			[14, 5],
			[8, 5],
			[6, 6]
		],
		fangs: [[
			15,
			3,
			2
		]],
		lipY: 5,
		jaw: {
			at: [2, 7],
			rest: .06,
			tone: 2,
			p: [
				[-3, -1],
				[6, 0],
				[13, -1],
				[14, 1],
				[11, 3],
				[4, 4],
				[-2, 3]
			],
			teeth: [[
				12,
				2,
				2
			]]
		}
	},
	opossum: {
		tucked: 1,
		neck: [10, 8.5],
		at: [30, -31],
		earGap: 6,
		eye: [5, -2],
		eyeMap: "glossy",
		iris: ["#33283c", "#1c1526"],
		toothEdge: 1,
		toothSize: .5,
		shut: .5,
		earShape: [[
			[-6, -7],
			[-9, -13],
			[-6, -17],
			[-1, -15],
			[1, -9]
		], [
			[-5, -9],
			[-6, -13],
			[-3, -14],
			[-1, -10]
		]],
		earPlanes: [
			[0, [
				[-6, -7],
				[-9, -13],
				[-6, -17],
				[-1, -15],
				[1, -9]
			]],
			[1, [
				[-5, -9],
				[-6, -13],
				[-4, -14],
				[-2, -10]
			]],
			[5, [
				[-7, -16],
				[-6, -17],
				[-2, -16],
				[-3, -15]
			]]
		],
		shape: [
			[-10, -1],
			[-7, -8],
			[0, -10],
			[6, -7],
			[14, -2],
			[22, 1],
			[24, 3],
			[21, 6],
			[13, 6],
			[7, 7],
			[2, 10],
			[-5, 10],
			[-10, 6]
		],
		planes: [
			[4, [
				[-7, -8],
				[0, -10],
				[6, -7],
				[14, -2],
				[22, 1],
				[12, 1],
				[2, -3]
			]],
			[2, [
				[-10, 3],
				[0, 5],
				[7, 7],
				[2, 10],
				[-5, 10],
				[-10, 6]
			]],
			[5, [
				[8, 0],
				[20, 2],
				[21, 5],
				[13, 5],
				[8, 4]
			]]
		],
		headMark: [[2, [
			[-6, -8],
			[0, -10],
			[3, -8],
			[0, -6],
			[-5, -5]
		]]],
		nose: [
			[21, -1],
			[24, 1],
			[24, 4],
			[21, 3]
		],
		whiskers: [
			[15, 3],
			[17, 4],
			[13, 4]
		],
		lip: [
			[22, 5],
			[14, 6],
			[8, 6],
			[5, 8]
		],
		fangs: [
			[
				19,
				5,
				3
			],
			[
				15,
				2,
				2
			],
			[
				11,
				3,
				2
			]
		],
		lipY: 5,
		jaw: {
			at: [2, 8],
			rest: .1,
			tone: 3,
			p: [
				[-3, -1],
				[8, 0],
				[16, -1],
				[17, 1],
				[13, 3],
				[5, 4],
				[-1, 4]
			],
			teeth: [[
				14,
				4,
				2
			]]
		}
	},
	wombat: {
		neck: [15.5, 14],
		at: [31, -31],
		earGap: 9,
		eye: [7, -5],
		eyeMap: "round",
		iris: ["#9a5c34", "#4a2c1c"],
		tucked: 1,
		shut: 3,
		flat: [14, 11],
		tongue: [[
			3,
			-2,
			2
		], [
			9,
			-2,
			1.8
		]],
		earShape: [[
			[-9, -10],
			[-11, -15],
			[-9, -19],
			[-5, -19],
			[-2, -16],
			[-2, -11]
		], [
			[-7, -11],
			[-8, -15],
			[-7, -17],
			[-4, -14]
		]],
		shape: [
			[-13, -2],
			[-11, -10],
			[-4, -15],
			[5, -15],
			[12, -11],
			[17, -6],
			[19, 0],
			[18, 6],
			[13, 10],
			[6, 11],
			[0, 14],
			[-7, 13],
			[-13, 7]
		],
		planes: [
			[4, [
				[-11, -10],
				[-4, -15],
				[5, -15],
				[12, -11],
				[8, -10],
				[-2, -11]
			]],
			[2, [
				[-13, 3],
				[-3, 8],
				[6, 9],
				[13, 10],
				[6, 11],
				[0, 14],
				[-7, 13],
				[-13, 7]
			]],
			[4, [
				[-3, 1],
				[4, 1],
				[6, 6],
				[0, 7]
			]],
			[5, [
				[10, 1],
				[15, 0],
				[19, 2],
				[18, 6],
				[13, 9],
				[8, 7]
			]]
		],
		nose: [
			[13, -6],
			[17, -6],
			[20, -3],
			[19, 1],
			[15, 0],
			[13, -3]
		],
		lip: [
			[18, 5],
			[14, 6.5],
			[10, 6],
			[7, 3.5]
		],
		fangs: [[
			15,
			3,
			2
		]],
		lipY: 6,
		jaw: {
			at: [2, 9],
			rest: .05,
			tone: 3,
			p: [
				[-3, -1],
				[7, 0],
				[12, -1],
				[14, 1],
				[11, 3],
				[4, 4],
				[-2, 3]
			],
			teeth: [[
				11,
				2,
				2
			]]
		}
	},
	gorilla: {
		...ape,
		at: [43, -77],
		neck: [21, 17],
		eye: [9, -6],
		eyeMap: "bead",
		iris: ["#c07a34", "#7a4418"],
		tucked: 1,
		shut: 3,
		earShape: [[
			[-6, -3],
			[-8, -6],
			[-6, -9],
			[-3, -8],
			[-3, -3]
		], [
			[-5, -5],
			[-6, -6],
			[-5, -7]
		]],
		shape: [
			[-13, 6],
			[-14, -6],
			[-12, -15],
			[-7, -21],
			[0, -22],
			[5, -18],
			[8, -13],
			[12, -12],
			[15, -9],
			[14, -6],
			[16, -2],
			[19, 1],
			[21, 5],
			[20.5, 10],
			[17, 12.5],
			[10, 13],
			[5, 16],
			[-3, 18],
			[-10, 16]
		],
		planes: [
			[4, [
				[-11, -16],
				[-7, -21],
				[0, -22],
				[5, -18],
				[3, -17],
				[-3, -19],
				[-8, -16]
			]],
			[2, [
				[-13, 6],
				[-4, 7],
				[2, 10],
				[5, 16],
				[-3, 18],
				[-10, 16]
			]],
			[2, [
				[5, -10],
				[9, -12],
				[15, -9],
				[14, -6],
				[16, -2],
				[19, 1],
				[21, 5],
				[20.5, 10],
				[17, 12.5],
				[10, 13],
				[6, 9],
				[4, 2]
			]],
			[4, [
				[5, -11],
				[9, -13],
				[12, -12],
				[15, -9],
				[11, -9.5],
				[6, -8.5]
			]],
			[3, [
				[9, 2],
				[14, 0],
				[19, 2],
				[21, 5],
				[20, 9],
				[12, 9],
				[8, 6]
			]],
			[4, [
				[14, -4],
				[16, -2],
				[19, 1],
				[16, 0]
			]]
		],
		nose: [
			[15.5, 0],
			[19, 1],
			[21, 4],
			[18, 4.5],
			[15.5, 3]
		],
		lip: [
			[20.5, 8],
			[16, 9.5],
			[11, 9],
			[7, 7]
		],
		fangs: [
			[
				17,
				6,
				3
			],
			[
				14,
				2,
				2
			],
			[
				11,
				3,
				2
			]
		],
		lipY: 9,
		gum: 8
	},
	gigantopithecus: {
		...ape,
		at: [48, -80],
		neck: [22, 17],
		tucked: 1,
		toothSize: .62,
		toothWide: 1.6,
		gum: 12,
		iris: ["#e0a040", "#8a5418"],
		shape: [
			[-15, 5],
			[-16, -7],
			[-11, -17],
			[-2, -21],
			[6, -17],
			[10, -11],
			[15, -9],
			[17, -5],
			[16, 0],
			[22, 3],
			[26, 9],
			[23, 14],
			[14, 15],
			[9, 19],
			[0, 21],
			[-10, 19]
		],
		planes: [
			[4, [
				[-11, -17],
				[-2, -21],
				[6, -17],
				[8, -13],
				[0, -15]
			]],
			[2, [
				[-15, 9],
				[-6, 13],
				[2, 16],
				[9, 19],
				[0, 21],
				[-10, 19]
			]],
			...locks([
				[
					-12,
					-15,
					7
				],
				[
					-8,
					-17,
					8
				],
				[
					-4,
					-19,
					7
				],
				[
					0,
					-19,
					6
				],
				[
					4,
					-17,
					5
				],
				[
					-14,
					-8,
					7
				],
				[
					-10,
					-8,
					8
				],
				[
					-13,
					1,
					8
				],
				[
					-9,
					2,
					8
				],
				[
					-11,
					10,
					7
				],
				[
					-6,
					10,
					7
				],
				[
					-3,
					15,
					5
				],
				[
					-1,
					-12,
					5
				]
			], 2),
			...locks([
				[
					-10,
					-13,
					6
				],
				[
					-6,
					-15,
					6
				],
				[
					-2,
					-16,
					5
				],
				[
					-12,
					-4,
					6
				],
				[
					-7,
					-4,
					5
				],
				[
					-11,
					5,
					6
				],
				[
					-7,
					6,
					6
				],
				[
					-8,
					14,
					5
				]
			], 4)
		],
		skin: ["gigantoFace", [
			[2, [
				[2, -12],
				[8, -13],
				[15, -9],
				[17, -5],
				[16, 0],
				[22, 3],
				[26, 9],
				[23, 14],
				[14, 15],
				[6, 15],
				[-1, 12],
				[-4, 4],
				[-2, -6]
			]],
			[3, [
				[-2, -4],
				[2, -7],
				[5, -3],
				[6, 4],
				[5, 11],
				[1, 11],
				[-3, 4]
			]],
			[4, [
				[-1, -3],
				[2, -5],
				[3, 0],
				[2, 5],
				[-1, 3]
			]],
			[4, [
				[3, -11],
				[8, -12.5],
				[15, -9],
				[16, -7],
				[9, -8.6],
				[4, -8.5]
			]],
			[1, [
				[4, -8.2],
				[9, -8.2],
				[15.5, -6.4],
				[9, -6.8]
			]],
			[2, [
				[6, -11],
				[7, -11],
				[7.4, -9],
				[6.4, -9]
			]],
			[2, [
				[10, -10.4],
				[11, -10.4],
				[11.4, -8.6],
				[10.4, -8.6]
			]],
			[1, [
				[7, -1.4],
				[12, -1],
				[13, .2],
				[8, -.2]
			]],
			[3, [
				[8, .4],
				[13, .8],
				[12, 2],
				[8, 1.6]
			]],
			[3, [
				[11, 3],
				[16, 1],
				[22, 4],
				[25, 9],
				[22, 13],
				[12, 13],
				[8, 9]
			]],
			[4, [
				[15, 3],
				[20, 4],
				[23, 8],
				[16, 6.5]
			]],
			[1, [
				[7.4, 4],
				[8.6, 4],
				[9, 8],
				[11, 12],
				[9.6, 12.2],
				[7.6, 8.6]
			]],
			[2, [
				[12, 7],
				[16, 8],
				[16, 9],
				[12, 8]
			]],
			[2, [
				[13, 9.6],
				[18, 10.4],
				[18, 11.3],
				[13, 10.6]
			]],
			[2, [
				[19, 8.6],
				[22, 9.6],
				[22, 10.5],
				[19, 9.6]
			]],
			[4, [
				[10, 5],
				[12, 4],
				[12, 5.4],
				[10, 6.4]
			]]
		]],
		nose: [
			[17, 1],
			[22, 3],
			[22, 5],
			[17, 4]
		],
		lip: [
			[25, 11],
			[20, 13],
			[13, 13],
			[8, 12]
		],
		fangs: [
			[
				20,
				7,
				4
			],
			[
				16,
				2,
				2
			],
			[
				12,
				3,
				3
			]
		],
		lipY: 13,
		jaw: {
			at: [1, 14],
			rest: .1,
			tone: 2,
			p: [
				[-6, -1],
				[8, 0],
				[20, -2],
				[23, 2],
				[20, 9],
				[9, 13],
				[-4, 10]
			],
			teeth: [[
				19,
				7,
				4
			]]
		}
	},
	anteater: {
		neck: [12, 8],
		at: [38, -46],
		earGap: 4,
		eye: [2, -2],
		eyeMap: "dot",
		iris: ["#33283c", "#1c1526"],
		flat: [],
		tongue: [
			[
				13,
				4,
				1.6
			],
			[
				22,
				8,
				1.5
			],
			[
				33,
				8,
				1.3
			],
			[
				43,
				3,
				1.2
			],
			[
				49,
				6,
				.7
			]
		],
		earShape: [[
			[-6, -5],
			[-8, -9],
			[-5, -11],
			[-2, -9],
			[-2, -5]
		], [
			[-5, -6],
			[-6, -8],
			[-4, -9]
		]],
		shape: [
			[-10, -2],
			[-6, -7],
			[1, -8],
			[9, -6],
			[20, -1],
			[31, 5],
			[40, 11],
			[42, 14],
			[39, 15],
			[29, 12],
			[18, 8],
			[8, 7],
			[1, 9],
			[-8, 7]
		],
		planes: [[4, [
			[-6, -7],
			[1, -8],
			[9, -6],
			[20, -1],
			[31, 5],
			[40, 11],
			[30, 7],
			[18, 2],
			[5, -4]
		]], [2, [
			[-10, 3],
			[2, 4],
			[18, 6],
			[29, 10],
			[39, 15],
			[29, 12],
			[18, 8],
			[8, 7],
			[1, 9],
			[-8, 7]
		]]],
		nose: [
			[38, 10],
			[41, 11],
			[42, 14],
			[39, 13]
		],
		lip: [
			[40, 14],
			[35, 13],
			[29, 11]
		],
		fangs: [[
			36,
			2,
			2
		]],
		lipY: 12,
		jaw: {
			at: [22, 9],
			rest: .03,
			tone: 2,
			p: [
				[-4, -1],
				[6, 2],
				[14, 5],
				[15, 7],
				[11, 7.5],
				[3, 5],
				[-4, 2]
			],
			teeth: [[
				12,
				2,
				2
			]]
		}
	},
	armadillo: {
		tongue: [[
			2,
			-1.5,
			1.6
		], [
			12,
			-1.5,
			1
		]],
		neck: [8.5, 7],
		at: [31, -25],
		earGap: 3,
		eye: [3, -2],
		eyeMap: "dot",
		iris: ["#33283c", "#1c1526"],
		flat: [17, 13],
		earShape: [[
			[-6, -6],
			[-10, -13],
			[-8, -18],
			[-4, -16],
			[-1, -7]
		], [
			[-6, -8],
			[-8, -13],
			[-7, -15],
			[-3, -9]
		]],
		shape: [
			[-9, -1],
			[-6, -8],
			[1, -9],
			[8, -6],
			[16, -1],
			[23, 4],
			[24, 7],
			[20, 8],
			[12, 7],
			[5, 8],
			[-3, 9],
			[-9, 6]
		],
		planes: [
			[4, [
				[-6, -8],
				[1, -9],
				[8, -6],
				[14, -2],
				[6, -3],
				[-2, -5]
			]],
			[2, [
				[-9, 3],
				[2, 4],
				[12, 5],
				[20, 8],
				[12, 7],
				[5, 8],
				[-3, 9],
				[-9, 6]
			]],
			[1, [
				[-6, -3],
				[0, -3.5],
				[0, -2.5],
				[-6, -2]
			]]
		],
		nose: [
			[21, 2],
			[24, 4],
			[24, 6],
			[21, 5]
		],
		lip: [
			[23, 7],
			[18, 7],
			[11, 6]
		],
		fangs: [[
			18,
			2,
			2
		]],
		lipY: 7,
		jaw: {
			at: [3, 7],
			rest: .05,
			tone: 2,
			p: [
				[-3, -1],
				[8, 0],
				[16, 0],
				[17, 1],
				[12, 3],
				[4, 3],
				[-2, 3]
			],
			teeth: [[
				14,
				2,
				2
			]]
		}
	},
	spidermonkey: {
		tongue: [[
			2,
			-1.5,
			1.6
		], [
			8,
			-1.5,
			1.2
		]],
		neck: [8.5, 7],
		at: [29, -74],
		earGap: 5,
		eye: [4, -2],
		eyeMap: "glossy",
		iris: ["#33283c", "#1c1526"],
		tucked: 1,
		gum: 4,
		toothSize: .55,
		toothEdge: 1,
		earShape: [[
			[-6, 0],
			[-8, -4],
			[-5, -6],
			[-3, -4],
			[-3, 1]
		], [
			[-5, -1],
			[-6, -3],
			[-5, -4]
		]],
		shape: [
			[-10, 1],
			[-10, -6],
			[-6, -12],
			[1, -14],
			[7, -10],
			[9, -5],
			[11, 0],
			[15, 3],
			[15, 7],
			[10, 9],
			[4, 10],
			[-4, 10]
		],
		planes: [
			[1, [
				[-10, 1],
				[-10, -6],
				[-6, -12],
				[1, -14],
				[7, -10],
				[8, -7],
				[2, -7],
				[-1, -3],
				[-2, 4],
				[0, 10],
				[-4, 10]
			]],
			[2, [
				[-8, -7],
				[-5, -11],
				[1, -13],
				[5, -10],
				[-2, -8]
			]],
			[5, [
				[9, 0],
				[14, 3],
				[14, 6],
				[10, 8],
				[7, 5]
			]]
		],
		nose: [
			[11, 1],
			[14, 2],
			[14, 4],
			[12, 3]
		],
		lip: [
			[14, 7],
			[10, 8],
			[6, 7]
		],
		fangs: [
			[
				12,
				5,
				3
			],
			[
				10,
				2,
				2
			],
			[
				8,
				3,
				2
			]
		],
		lipY: 7,
		jaw: {
			at: [1, 8],
			rest: .08,
			tone: 3,
			p: [
				[-3, -1],
				[5, 0],
				[11, -1],
				[12, 1],
				[9, 4],
				[3, 4],
				[-2, 3]
			],
			teeth: [[
				9,
				4,
				3
			]]
		}
	},
	giraffe: {
		neck: [16, 7.5],
		flow: 1,
		at: [58, -171],
		earGap: 5,
		eye: [3, -4],
		eyeMap: "lash",
		iris: ["#4a3026", "#2a1a18"],
		flat: [27, 22],
		comb: {
			coat: "giraffe",
			r: 3,
			mark: "black"
		},
		earShape: [[
			[-7, -6],
			[-18, -9],
			[-21, -6],
			[-16, -2],
			[-7, -1]
		], [
			[-9, -5],
			[-16, -7],
			[-17, -6],
			[-13, -3]
		]],
		shape: [
			[-10, -1],
			[-8, -10],
			[0, -13],
			[8, -10],
			[17, -5],
			[26, -1],
			[31, 4],
			[31, 9],
			[26, 11],
			[17, 8],
			[10, 9],
			[4, 12],
			[-5, 13],
			[-11, 7]
		],
		planes: [
			[4, [
				[-8, -10],
				[0, -13],
				[8, -10],
				[17, -5],
				[26, -1],
				[16, -1],
				[3, -7]
			]],
			[3, [
				[-10, 2],
				[0, 4],
				[12, 4],
				[17, 8],
				[10, 9],
				[4, 12],
				[-5, 13],
				[-11, 7]
			]],
			[5, [
				[20, 2],
				[28, 3],
				[31, 7],
				[26, 11],
				[18, 8]
			]]
		],
		headMark: [
			[2, [
				[-8, -4],
				[-4, -6],
				[-1, -2],
				[-5, 1],
				[-9, 1]
			]],
			[2, [
				[-6, 4],
				[-1, 3],
				[1, 7],
				[-4, 10],
				[-8, 7]
			]],
			[2, [
				[4, 2],
				[8, 2],
				[9, 5],
				[5, 7]
			]],
			[2, [
				[10, -5],
				[14, -4],
				[13, -1],
				[10, -2]
			]]
		],
		nose: [
			[27, 1],
			[30, 4],
			[29, 5],
			[26, 3]
		],
		lip: [
			[31, 8],
			[26, 10],
			[17, 8],
			[12, 8]
		],
		fangs: [[
			26,
			3,
			2
		]],
		lipY: 9,
		jaw: {
			at: [3, 9],
			rest: .06,
			tone: 3,
			p: [
				[-3, 0],
				[9, 0],
				[22, -1],
				[24, 1],
				[20, 4],
				[9, 5],
				[-1, 5]
			],
			teeth: [[
				20,
				2,
				2
			]]
		},
		horns: [{
			ramp: "giraffe",
			shift: [6, 0],
			tubes: [[
				[
					-3,
					-10,
					2.4
				],
				[
					-5,
					-17,
					2.2
				],
				[
					-5.5,
					-19,
					2.8
				]
			]]
		}]
	},
	camel: {
		neck: [14.5, 9],
		flow: 1,
		at: [59, -92],
		bow: [7, 14],
		earGap: 5,
		eye: [4, -5],
		eyeMap: "sleepy",
		iris: ["#4a3026", "#2a1a18"],
		flat: [25, 20],
		earShape: [[
			[-8, -7],
			[-14, -12],
			[-15, -16],
			[-10, -15],
			[-3, -10]
		], [
			[-8, -9],
			[-12, -13],
			[-10, -13],
			[-5, -10]
		]],
		shape: [
			[-10, -2],
			[-7, -10],
			[0, -12],
			[7, -10],
			[15, -7],
			[23, -5],
			[28, -1],
			[30, 4],
			[28, 9],
			[22, 9],
			[16, 6],
			[9, 7],
			[3, 11],
			[-5, 12],
			[-11, 6]
		],
		planes: [
			[4, [
				[-7, -10],
				[0, -12],
				[7, -10],
				[15, -7],
				[23, -5],
				[27, -2],
				[15, -3],
				[3, -7]
			]],
			[2, [
				[-10, 2],
				[0, 4],
				[12, 3],
				[16, 6],
				[9, 7],
				[3, 11],
				[-5, 12],
				[-11, 6]
			]],
			[4, [
				[20, 0],
				[27, 1],
				[28, 5],
				[25, 8],
				[20, 6]
			]]
		],
		nose: [
			[24, -4],
			[27, -2],
			[27, 0],
			[24, -2]
		],
		lip: [
			[29, 6],
			[24, 7],
			[16, 5],
			[11, 6]
		],
		fangs: [[
			24,
			3,
			2
		]],
		lipY: 7,
		jaw: {
			at: [3, 8],
			rest: .06,
			tone: 3,
			p: [
				[-3, 0],
				[9, -1],
				[20, -1],
				[23, 2],
				[21, 6],
				[14, 5],
				[6, 5],
				[-1, 5]
			],
			teeth: [[
				19,
				2,
				2
			]]
		}
	},
	hare: {
		tongue: [[
			2,
			-1.5,
			1.6
		], [
			8,
			-1.5,
			1.2
		]],
		neck: [9.5, 8],
		at: [27, -46],
		earGap: 9,
		eye: [4, -3],
		eyeMap: "glossy",
		iris: ["#33283c", "#1c1526"],
		flat: [14, 10],
		earShape: [[
			[-7, -6],
			[-13, -22],
			[-14, -33],
			[-11, -39],
			[-7, -35],
			[-3, -22],
			[0, -8]
		], [
			[-6, -10],
			[-10, -22],
			[-11, -32],
			[-8, -31],
			[-5, -22],
			[-3, -10]
		]],
		earTone: 2,
		earPlanes: [[0, [
			[-14, -31],
			[-14, -33],
			[-11, -39],
			[-7, -35],
			[-6.5, -31],
			[-10, -33]
		]]],
		shape: [
			[-9, -1],
			[-7, -8],
			[0, -11],
			[7, -9],
			[13, -5],
			[17, -1],
			[17, 3],
			[13, 6],
			[7, 6],
			[3, 9],
			[-4, 10],
			[-9, 6]
		],
		planes: [
			[4, [
				[-7, -8],
				[0, -11],
				[7, -9],
				[13, -5],
				[7, -5],
				[0, -7]
			]],
			[2, [
				[-9, 3],
				[1, 5],
				[7, 6],
				[3, 9],
				[-4, 10],
				[-9, 6]
			]],
			[5, [
				[8, 0],
				[15, 0],
				[16, 3],
				[13, 5],
				[8, 4]
			]]
		],
		nose: [
			[14, -4],
			[17, -2],
			[17, 0],
			[15, -1]
		],
		whiskers: [
			[12, 2],
			[14, 3],
			[11, 4]
		],
		lip: [
			[16, 3],
			[13, 5],
			[8, 5]
		],
		fangs: [[
			13,
			3,
			2
		]],
		lipY: 5,
		jaw: {
			at: [2, 7],
			rest: .06,
			tone: 3,
			p: [
				[-3, -1],
				[5, 0],
				[11, -1],
				[12, 1],
				[9, 3],
				[3, 4],
				[-2, 3]
			],
			teeth: [[
				10,
				2,
				2
			]]
		}
	},
	megatherium: {
		neck: [18, 12],
		flow: 1,
		at: [45, -72],
		earGap: 6,
		eye: [5, -4],
		eyeMap: "bead",
		iris: ["#6b4a2c", "#3e2a1c"],
		flat: [25, 20],
		earShape: [[
			[-8, -6],
			[-10, -11],
			[-7, -14],
			[-3, -12],
			[-3, -6]
		], [
			[-7, -7],
			[-8, -10],
			[-6, -12],
			[-4, -8]
		]],
		shape: [
			[-14, 3],
			[-13, -6],
			[-8, -12],
			[0, -15],
			[8, -13],
			[14, -8],
			[22, -6],
			[29, -3],
			[32, 3],
			[29, 9],
			[20, 10],
			[12, 11],
			[5, 16],
			[-4, 18],
			[-12, 13]
		],
		planes: [
			[4, [
				[-8, -12],
				[0, -15],
				[8, -13],
				[14, -8],
				[6, -9],
				[-3, -10]
			]],
			[2, [
				[-14, 5],
				[-4, 9],
				[6, 9],
				[12, 11],
				[5, 16],
				[-4, 18],
				[-12, 13]
			]],
			[4, [
				[2, -9],
				[10, -9],
				[16, -6],
				[22, -4],
				[21, 5],
				[12, 8],
				[3, 6],
				[-1, -1]
			]],
			[5, [
				[4, -8.6],
				[10, -8.6],
				[15, -6],
				[9, -6],
				[4, -6.6]
			]],
			[1, [
				[-3, 0],
				[2, -5.4],
				[9, -5.4],
				[11, -2],
				[6, .4],
				[1, 3]
			]],
			[3, [
				[19, -4],
				[26, -3],
				[31, 2],
				[28, 8],
				[19, 9],
				[16, 3]
			]],
			[4, [
				[21, -2],
				[27, -1],
				[29, 3],
				[22, 3]
			]],
			...locks([
				[
					-12,
					-6,
					8
				],
				[
					-9,
					-9,
					8
				],
				[
					-5,
					-11,
					7
				],
				[
					-11,
					3,
					8
				],
				[
					-7,
					5,
					8
				],
				[
					-3,
					8,
					7
				],
				[
					1,
					9,
					6
				],
				[
					-8,
					-2,
					7
				]
			], 2),
			...locks([
				[
					-10,
					-8,
					7
				],
				[
					-6,
					-10,
					6
				],
				[
					-9,
					4,
					7
				],
				[
					-5,
					6,
					7
				],
				[
					-1,
					8,
					6
				]
			], 4)
		],
		nose: [
			[25, -5],
			[29, -3],
			[31, 0],
			[28, 1],
			[26, -1]
		],
		wrinkles: [[16, 0]],
		lip: [
			[30, 6],
			[26, 8],
			[19, 8],
			[12, 7]
		],
		fangs: [[
			25,
			3,
			2
		]],
		lipY: 8,
		jaw: {
			at: [3, 10],
			rest: .06,
			tone: 2,
			p: [
				[-3, -1],
				[9, 0],
				[21, -1],
				[24, 1],
				[20, 5],
				[9, 7],
				[-2, 5]
			],
			teeth: [[
				19,
				2,
				2
			]]
		}
	}
};
const ANIMALS_B = {
	hippo: {
		name: "hippo",
		body: "hippo",
		head: "hippo",
		tailShape: [
			[
				4,
				2,
				3
			],
			[
				-2,
				9,
				2.4,
				0,
				-6
			],
			[
				-4,
				17,
				2.6,
				2,
				-12
			]
		],
		coat: "hippo",
		legMark: "creases",
		size: 1.5
	},
	zebra: {
		name: "zebra",
		body: "zebra",
		head: "zebra",
		tail: "cord",
		coat: "zebra",
		mane: "gorilla",
		mark: "zebra",
		neckMark: "zebraNeck",
		legMark: "zebraLeg",
		size: 1.05
	},
	porcupine: {
		name: "porcupine",
		body: "porcupine",
		head: "porcupine",
		tailShape: [],
		coat: "porcupine",
		size: 1.05
	},
	opossum: {
		name: "opossum",
		body: "opossum",
		head: "opossum",
		tailShape: [
			[
				3,
				2,
				3.4
			],
			[
				-12,
				6,
				2.6,
				0,
				-8
			],
			[
				-26,
				14,
				2.1,
				0,
				-16
			],
			[
				-38,
				11,
				1.8,
				4,
				-24
			],
			[
				-42,
				1,
				1.5,
				6,
				-26
			],
			[
				-36,
				-4,
				1.2,
				6,
				-26
			]
		],
		tailCoat: "pinkTail",
		tailMark: "bareTail",
		coat: "opossum",
		face: "opossumFace",
		legMark: "black",
		mark: "grizzled",
		size: 1
	},
	wombat: {
		name: "wombat",
		body: "wombat",
		head: "wombat",
		tailShape: [],
		mark: "strands",
		neckMark: "strands",
		coat: "wombat",
		size: .98
	},
	gorilla: {
		name: "gorilla",
		body: "gorilla",
		head: "gorilla",
		tailShape: [],
		coat: "gorilla",
		face: "gorillaFace",
		mark: "silver",
		neckMark: "black",
		legMark: "black",
		hindMark: "silverHip",
		size: 1.22
	},
	gigantopithecus: {
		name: "Gigantopithecus",
		body: "gigantopithecus",
		head: "gigantopithecus",
		tailShape: [],
		coat: "giganto",
		pawCoat: "gigantoFace",
		beard: "giganto",
		mark: "strands",
		neckMark: "strands",
		legMark: "strands",
		size: 1.62
	},
	anteater: {
		name: "anteater",
		body: "anteater",
		head: "anteater",
		tailShape: [
			[
				3,
				2,
				6
			],
			[
				-12,
				1,
				11,
				0,
				-6
			],
			[
				-30,
				7,
				15,
				0,
				-14
			],
			[
				-46,
				16,
				13,
				2,
				-24
			],
			[
				-57,
				27,
				3,
				4,
				-34
			]
		],
		tailFur: 6,
		tailMark: "strands",
		mark: "strands",
		neckMark: "strands",
		coat: "anteater"
	},
	armadillo: {
		name: "armadillo",
		body: "armadillo",
		head: "armadillo",
		tailShape: [
			[
				3,
				4,
				5
			],
			[
				-9,
				10,
				3.6,
				0,
				-6
			],
			[
				-20,
				16,
				2.4,
				0,
				-14
			],
			[
				-30,
				18,
				1,
				3,
				-20
			]
		],
		tailMark: "shellTail",
		coat: "armadillo",
		size: 1.1
	},
	spidermonkey: {
		name: "spider monkey",
		body: "spidermonkey",
		head: "spidermonkey",
		tailShape: [
			[
				3,
				0,
				3.6
			],
			[
				-13,
				2,
				3.2,
				0,
				-4
			],
			[
				-27,
				-10,
				3,
				0,
				-6
			],
			[
				-32,
				-30,
				2.8,
				4,
				-4
			],
			[
				-22,
				-46,
				2.6,
				6
			],
			[
				-9,
				-44,
				2.4,
				6
			],
			[
				-7,
				-33,
				2.2,
				6
			],
			[
				-15,
				-30,
				1.8,
				6
			]
		],
		coat: "spider",
		face: "spiderFace",
		legMark: "black",
		size: .98
	},
	giraffe: {
		name: "giraffe",
		body: "giraffe",
		head: "giraffe",
		tail: "cord",
		coat: "giraffe",
		mane: "gorilla",
		mark: "giraffe",
		neckMark: "giraffe",
		legMark: "giraffeLeg",
		size: 1.2
	},
	camel: {
		name: "camel",
		body: "camel",
		head: "camel",
		tail: "cord",
		coat: "camel",
		mane: "camelWool",
		size: 1.22
	},
	hare: {
		name: "Arctic hare",
		body: "hare",
		head: "hare",
		tail: "stub",
		coat: "hare",
		size: .95
	},
	megatherium: {
		name: "Megatherium",
		body: "megatherium",
		head: "megatherium",
		tailShape: [
			[
				12,
				16,
				16
			],
			[
				-6,
				24,
				12.5,
				0,
				-4
			],
			[
				-22,
				31,
				8.5,
				0,
				-10
			],
			[
				-37,
				34,
				4,
				2,
				-16
			]
		],
		tailFur: 3,
		tailMark: "strands",
		coat: "sloth",
		mark: "strands",
		neckMark: "strands",
		size: 1.58
	}
};
const curve = (x, y, dx, dy, w, n = 16) => {
	const P = [], Q = [];
	for (let q = 0; q <= n; q++) {
		const u = q / n, X = x + dx * u, Y = y + dy * u * u, h = w / 2 * (1 - u) ** .7;
		P.push([X - h * .3, Y - h]);
		Q.unshift([X + h * .3, Y + h]);
	}
	return [...P, ...Q];
};
const PAWS_B = {
	ape: {
		arm: 1.35,
		draw({ out, poly, blank, coat }, F, far, striking, front) {
			const f = (P) => P.map(([x, y]) => [F[0] + x, F[1] + y]), T = blank();
			if (front) {
				poly(T, f([
					[-7, 0],
					[-8, -6],
					[-5, -11],
					[5, -11],
					[9, -8],
					[10, -3],
					[8, 0]
				]), 2);
				poly(T, f([
					[-5, -10],
					[5, -11],
					[9, -8],
					[8, -6],
					[-4, -7]
				]), 3);
				for (const x of [
					-4,
					0,
					4
				]) {
					poly(T, f([
						[x - .8, -5.4],
						[x + 2.8, -5.4],
						[x + 2.8, -3],
						[x - .8, -3]
					]), 3);
					poly(T, f([
						[x + 2.9, -5],
						[x + 3.9, -5],
						[x + 3.9, 0],
						[x + 2.9, 0]
					]), 0);
				}
				poly(T, f([
					[-7, -2.6],
					[8, -2.6],
					[8, -1.8],
					[-7, -1.8]
				]), 1);
			} else {
				poly(T, f([
					[-8, 0],
					[-8, -5],
					[-4, -9],
					[4, -8],
					[11, -5],
					[14, -2],
					[14, 0]
				]), 2);
				poly(T, f([
					[-3, -8],
					[4, -8],
					[11, -5],
					[5, -5]
				]), 3);
				for (const x of [6, 10]) poly(T, f([
					[x, -4],
					[x + 1.1, -4],
					[x + 1.1, 0],
					[x, 0]
				]), 0);
			}
			out.stamp(T, coat, { far });
		}
	},
	hand: { draw({ out, poly, blank, coat }, F, far, striking) {
		const f = (P) => P.map(([x, y]) => [F[0] + x, F[1] + y]);
		if (striking) for (const y of [
			-7,
			-4,
			-1
		]) out.stamp(poly(blank(), f([
			[0, y - 1],
			[8, y - 1],
			[12, y + 1],
			[12, y + 4],
			[10, y + 3],
			[7, y + 1.4],
			[0, y + 1.4]
		]), 3), coat, {
			far,
			edge: 0
		});
		else {
			const T = poly(poly(blank(), f([
				[-5, 0],
				[-5, -4],
				[-1, -6],
				[6, -5],
				[12, -2],
				[13, 0]
			]), 2), f([
				[-3, -5],
				[-1, -6],
				[6, -5],
				[10, -3],
				[3, -3]
			]), 3);
			for (const x of [4, 8]) poly(T, f([
				[x, -3],
				[x + 1.1, -3],
				[x + 1.1, 0],
				[x, 0]
			]), 0);
			out.stamp(T, coat, { far });
		}
	} },
	hare: {
		arm: .8,
		draw({ out, poly, blank, coat }, F, far, striking, front) {
			const f = (P) => P.map(([x, y]) => [F[0] + x, F[1] + y]), T = blank();
			if (front) {
				poly(T, f([
					[-3, 0],
					[-3, -5],
					[2, -6],
					[6, -4],
					[8, -2],
					[8, 0]
				]), 3);
				poly(T, f([
					[4, -3],
					[5, -3],
					[5, 0],
					[4, 0]
				]), 1);
			} else {
				poly(T, f([
					[-15, 0],
					[-16, -5],
					[-12, -9],
					[-3, -7],
					[5, -6],
					[10, -3],
					[11, 0]
				]), 3);
				poly(T, f([
					[-12, -8],
					[-3, -7],
					[5, -6],
					[9, -4],
					[-4, -4]
				]), 4);
				for (const x of [4, 7]) poly(T, f([
					[x, -3],
					[x + 1.1, -3],
					[x + 1.1, 0],
					[x, 0]
				]), 1);
			}
			out.stamp(T, coat, { far });
		}
	},
	sloth: {
		arm: .88,
		draw({ out, poly, blank, above, coat }, F, far, striking, front) {
			const f = (P) => P.map(([x, y]) => [F[0] + x, F[1] + y]), T = poly(poly(blank(), f([
				[-9, 0],
				[-9, -7],
				[-5, -12],
				[5, -12],
				[10, -8],
				[12, -3],
				[12, 0]
			]), 2), f([
				[-4, -11],
				[5, -12],
				[10, -8],
				[3, -8]
			]), 3);
			out.stamp(T, coat, { far });
			const [n, d, w] = front ? striking ? [
				16,
				11,
				5
			] : [
				11,
				4.6,
				4.6
			] : [
				7,
				2.6,
				3.4
			];
			for (const [x, y] of front ? [
				[11, -3.4],
				[4.5, -4.4],
				[-2, -5.2]
			] : [[9.6, -2.8], [4, -3.4]]) {
				const bone = blank();
				poly(bone, f(curve(x - 1, y, n + 2, d, w + 2)), 0);
				poly(bone, f(curve(x, y, n, d, w)), 3);
				poly(bone, f(curve(x + 1, y - .8, n - 3, d - 2, w * .45)), 5);
				out.stamp(front && striking ? bone : above(bone, F[1]), "bone", {
					far: far * 2,
					line: false
				});
				out.stamp(poly(poly(blank(), f([
					[x - 4.5, y - 2.4],
					[x - 1, y - 3.8],
					[x + 2.6, y - 2.4],
					[x + 3.4, y + .6],
					[x + 1.6, y + 3],
					[x - 3, y + 3.2]
				]), 2), f([
					[x - 3.4, y - 2.4],
					[x - .6, y - 3.4],
					[x + 2, y - 2],
					[x + 1, y - .6],
					[x - 2.4, y - .8]
				]), 3), coat, { far });
			}
		}
	}
};
function quills({ out, poly, blank, back, g }, coat) {
	const long = g.look?.has?.includes("spines") ? 1.95 : 1;
	for (const [n, len, sink, off] of [
		[
			17,
			36,
			5,
			0
		],
		[
			12,
			24,
			9,
			.03
		],
		[
			9,
			15,
			14,
			.01
		]
	]) {
		const T = blank();
		for (let i = 0; i < n; i++) {
			const u = i / (n - 1), [x, y0] = back(Math.min(.96, u * .94 + off)), a = (-168 + 78 * u + (i * 37 % 9 - 4)) * Math.PI / 180, l = len * (.8 + .3 * Math.sin(Math.min(1, u * 1.05) * Math.PI * .92)) * (u > .75 ? 1 - (u - .75) * 1.7 : 1) * long + i * 53 % 5 * long, y = y0 + sink * (1 - u * .3), c = Math.cos(a), s = Math.sin(a);
			const bit = (p, q, w0, w1, t) => poly(T, [
				[x + c * l * p - s * w0, y + s * l * p + c * w0],
				[x + c * l * q - s * w1, y + s * l * q + c * w1],
				[x + c * l * q + s * w1, y + s * l * q - c * w1],
				[x + c * l * p + s * w0, y + s * l * p - c * w0]
			], t);
			bit(0, 1, 2.1, 1.1, 0);
			bit(0, .5, 1.1, 1.1, len > 30 ? 2 : 1);
			if (len > 30) bit(.4, .58, 1.1, 1, 4);
			bit(.58, .74, 1, .9, 1);
			bit(.74, 1.02, .9, .5, len > 20 ? 5 : 4);
		}
		out.stamp(T, coat, { line: false });
	}
}
function shell({ out, tube, b, B }, coat, mark) {
	const T = tube([
		B.hip,
		B.mid,
		B.chest
	].map(([x, y, r], i) => [...b(x + (i - 1) * 3, y - 2), r + B.shell - (i === 2 ? 1 : 0)]), {
		hatch: 0,
		mark: (x, y, v, t, n) => n > .5 ? 0 : n > .4 ? 1 : n > .3 ? 4 : Math.max(1, mark(x, y, v, t, n))
	});
	for (let i = 0; i < T.length; i++) if (!T[i]) T[i] = -1;
	out.stamp(T, coat, { edge: 0 });
}
function humps({ out, tube, b, B }, coat) {
	for (const [dx, dy, r] of B.humps) {
		const [x, y] = b(B.mid[0] + dx, B.mid[1] + dy);
		out.stamp(tube([
			[
				x + 1,
				y + 14,
				r * 1.4
			],
			[
				x,
				y + 3,
				r
			],
			[
				x - 1,
				y - 4,
				r * .8
			]
		], { fur: 1.4 }), coat, { line: false });
	}
}
// ../prototype5/beast.js
Object.assign(MARKS, MARKS_B);
const grid = (v) => Math.floor(v / 1);
const lap = (v) => v < 0 ? v + 840 * Math.ceil(-v / 840) : v;
const wx = (x) => lap(grid(x - 172 - OX) + 116);
const wy = (y) => lap(grid(y - 296 - OY) + 192);
let L = (() => {
	const v = [
		-.45,
		-.75,
		.5
	], n = Math.hypot(...v);
	return v.map((a) => a / n);
})();
let OX = 0;
let OY = 0;
let Z = 1;
const zx = (x) => 172 + OX + (x - 172) * Z;
const zy = (y) => 296 + OY + (y - 296) * Z;
const lerp = (a, b, t) => a + (b - a) * t;
const RAMP = {
	wolf: [
		"#1b1a2e",
		"#34365a",
		"#566080",
		"#8791a5",
		"#bac2c4",
		"#eeeade"
	],
	lion: [
		"#2a1426",
		"#6a2d33",
		"#a55734",
		"#d68c45",
		"#f0c06a",
		"#fce8b2"
	],
	lionMane: [
		"#22101f",
		"#43202e",
		"#73322b",
		"#a04c2c",
		"#c97236",
		"#e59a4c"
	],
	mix: [
		"#211831",
		"#463350",
		"#77585f",
		"#ab8672",
		"#d9bd94",
		"#f6ead0"
	],
	mixMane: [
		"#19162b",
		"#2c2a4a",
		"#46466b",
		"#676c8c",
		"#949bae",
		"#c3c7ca"
	],
	...COATS,
	...COATS_B
};
const spline = (P, n = 26) => {
	const out = [], q = [
		P[0],
		...P,
		P[P.length - 1]
	];
	for (let i = 1; i < q.length - 2; i++) for (let k = 0; k < n; k++) {
		const t = k / n, a = q[i - 1], b = q[i], c = q[i + 1], d = q[i + 2];
		out.push([
			0,
			1,
			2
		].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
	}
	out.push(P[P.length - 1]);
	return out;
};
const filled = (T, visit) => {
	const four = new Int32Array(T.buffer);
	for (let q = 0, n = four.length; q < n; q++) if (four[q] !== -1) {
		for (let i = q * 4, end = i + 4; i < end; i++) if (T[i] >= 0) visit(i);
	}
};
const around = (T) => {
	const E = (/* @__PURE__ */ new Int8Array(124800)).fill(-1);
	filled(T, (i) => {
		for (const k of [
			i - 1,
			i + 1,
			i - 400,
			i + 400
		]) {
			const x = k % 400;
			if (k >= 400 && k < 124400 && x > 0 && x < 399 && T[k] < 0) E[k] = 0;
		}
	});
	return E;
};
const bright = (T) => {
	let any = false;
	filled(T, (i) => {
		any ||= T[i] > 2;
	});
	return any;
};
var Layer = class {
	constructor() {
		this.t = (/* @__PURE__ */ new Int8Array(124800)).fill(-1);
		this.r = /* @__PURE__ */ new Uint8Array(124800);
		this.ramps = [];
		this.rim = false;
		this.leg = false;
		this.legs = /* @__PURE__ */ new Uint8Array(124800);
	}
	ramp(name) {
		let i = this.ramps.indexOf(name);
		if (i < 0) i = this.ramps.push(name) - 1;
		return i;
	}
	stamp(tone, ramp, { line = true, far = 0, edge = 1 } = {}) {
		if (this.rim && ramp === "bone" && bright(tone)) this.stamp(around(tone), "rim", { line: false });
		const R = this.ramp(ramp);
		filled(tone, (i) => {
			const x = i % 400, y = (i - x) / 400;
			let v = tone[i];
			const open = (dx, dy) => {
				const X = x + dx, Y = y + dy;
				return X < 0 || Y < 0 || X >= 400 || Y >= 312 || tone[Y * 400 + X] < 0;
			};
			if (line && this.t[i] >= 0 && (open(0, 1) || open(1, 0) || open(-1, 0))) v = this.leg && this.legs[i] ? 0 : Math.min(v, edge);
			this.t[i] = Math.max(0, v - far);
			this.r[i] = R;
			this.legs[i] = this.leg ? 1 : 0;
		});
	}
	fade(tone, coats, [[ax, ay], [bx, by]], r) {
		const R = coats.map((c) => this.ramp(c)), long = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / long, uy = (by - ay) / long, from = -r * .5, span = long * .82 - from;
		filled(tone, (i) => {
			const x = i % 400, y = (i - x) / 400, across = (y - ay) * ux - (x - ax) * uy, tuft = [
				0,
				.5,
				.9,
				.35,
				.7,
				.15
			][(Math.floor(across) % 6 + 6) % 6];
			const q = Math.floor(((x - ax) * ux + (y - ay) * uy - from) / span * coats.length + tuft);
			if (q < coats.length) this.r[i] = R[Math.max(0, q)];
		});
	}
};
const RUNS = /* @__PURE__ */ new Set([
	"cheetah",
	"dots",
	"zebraNeck",
	"spots",
	"smudges",
	"tiger",
	"giraffe",
	"zebra",
	"flecks",
	"tabby"
]);
const above = (T, y) => {
	T.fill(-1, Math.max(0, Math.round(zy(y))) * 400);
	return T;
};
const blank = () => (/* @__PURE__ */ new Int8Array(124800)).fill(-1);
const solidTube = (P, o) => tube(P, o);
const DEPTH = /* @__PURE__ */ new Float32Array(124800);
const OWNER = /* @__PURE__ */ new Int16Array(124800);
function tube(P, o = {}) {
	const S = spline(P).map(([x, y, r]) => [
		zx(x),
		zy(y),
		r * Z
	]), T = blank(), D = DEPTH, fur = (o.fur || 0) * 1, radius = [];
	let run = 0, x0 = 400, x1 = -1, y0 = 312, y1 = -1;
	S.forEach((s, k) => {
		if (k) run += Math.hypot(s[0] - S[k - 1][0], s[1] - S[k - 1][1]);
		const R = Math.max(.6, s[2]) + (fur ? (o.belly ? fur : fur * .6) * (1 - run / 1 % 7 / 7) : 0);
		radius.push(R);
		x0 = Math.min(x0, Math.max(0, Math.floor(s[0] - R)));
		x1 = Math.max(x1, Math.min(399, Math.floor(s[0] + R)));
		y0 = Math.min(y0, Math.max(0, Math.floor(s[1] - R)));
		y1 = Math.max(y1, Math.min(311, Math.floor(s[1] + R)));
	});
	for (let y = y0; y <= y1; y++) D.fill(-1, y * 400 + x0, y * 400 + x1 + 1);
	S.forEach(([sx, sy], k) => {
		const R = radius[k], RR = R * R;
		for (let y = Math.max(0, Math.floor(sy - R)), yn = Math.min(311, sy + R); y <= yn; y++) {
			const dy = y + .5 - sy, room = RR - dy * dy;
			if (room < 0) continue;
			const half = Math.sqrt(room);
			for (let x = Math.max(0, Math.ceil(sx - half - .5)), xn = Math.min(399, sx + half - .5), i = y * 400 + x; x <= xn; x++, i++) {
				const dx = x + .5 - sx, zz = room - dx * dx;
				if (zz > D[i]) {
					D[i] = zz;
					OWNER[i] = k;
				}
			}
		}
	});
	for (let y = y0; y <= y1; y++) for (let x = x0, i = y * 400 + x0; x <= x1; x++, i++) {
		if (D[i] < 0 || o.inside && o.inside[i] > D[i]) continue;
		const k = OWNER[i], R = radius[k], dx = x + .5 - S[k][0], dy = y + .5 - S[k][1], z = Math.sqrt(Math.max(0, R * R - dx * dx - dy * dy));
		let l = dx / R * L[0] + dy / R * L[1] + z / R * L[2];
		if (o.hatch !== 0) l += ((wx(x) * 2 + wy(y) * 3) % 7 / 7 - .5) * (o.hatch || .07);
		let v = l > .8 ? 4 : l > .4 ? 3 : l > -.02 ? 2 : 1;
		if (o.belly && dy / R > o.belly + [
			0,
			.05,
			.1,
			.15,
			.1,
			.05
		][(wx(x) >> 1) % 6]) v = Math.min(5, Math.max(3, v + 2));
		if (o.mark) v = o.mark(wx(x), wy(y), v, k / S.length, dy / R);
		T[i] = Math.max(v ? 1 : 0, Math.min(5, v + (o.add || 0)));
	}
	return T;
}
function poly(T, raw, tone) {
	const pts = raw.map(([x, y]) => [zx(x), zy(y)]);
	const ys = pts.map((p) => p[1]);
	for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(311, Math.max(...ys)); y++) {
		const X = [], c = y + .5;
		pts.forEach((a, i) => {
			const b = pts[(i + 1) % pts.length];
			if (a[1] <= c !== b[1] <= c) X.push(a[0] + (c - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
		});
		X.sort((a, b) => a - b);
		for (let k = 0; k + 1 < X.length; k += 2) for (let x = Math.max(0, Math.ceil(X[k] - .5)); x <= Math.min(399, X[k + 1] - .5); x++) T[y * 400 + x] = tone;
	}
	return T;
}
const bend = (a, b, l1, l2, side) => {
	const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .1) || 1, k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
	return [a[0] + dx / d * k - dy / d * h * side, a[1] + dy / d * k + dx / d * h * side];
};
const BODY = {
	wolf: {
		hip: [
			-29,
			-45,
			12
		],
		mid: [
			-5,
			-43,
			11.5
		],
		chest: [
			19,
			-45,
			16
		],
		leg: 1,
		belly: .5,
		fur: 1.6,
		paw: "dog"
	},
	lion: {
		hip: [
			-32,
			-44,
			14
		],
		mid: [
			-5,
			-42,
			13.5
		],
		chest: [
			20,
			-45,
			17.5
		],
		leg: 1.28,
		belly: .58,
		fur: 0,
		paw: "cat"
	},
	...BODIES$1,
	...BODIES_B
};
const EYE = {
	wolf: [
		"KKK.......",
		".KKKKK....",
		"..KDDPKKK.",
		"...KAWPKKK",
		"....KKKK.."
	],
	lion: [
		"KKKK......",
		".KKKKKKK..",
		"..KADPDKK.",
		"..KAAPWK..",
		"...KKKKKK."
	],
	...EYES,
	...EYES_B
};
const HEAD = {
	wolf: {
		neck: [13, 9.5],
		at: [45, -67],
		ear: "wolf",
		eye: [7, -4],
		eyeMap: "wolf",
		iris: ["#ffc23a", "#c97a1e"],
		shape: [
			[-12, -2],
			[-9, -9],
			[-1, -12],
			[7, -9],
			[12, -5],
			[23, -3],
			[27, -1],
			[27, 3],
			[22, 4],
			[14, 3],
			[8, 5],
			[5, 9],
			[1, 12],
			[-7, 15],
			[-9, 10],
			[-15, 10],
			[-14, 4]
		],
		planes: [
			[4, [
				[-9, -9],
				[-1, -12],
				[7, -9],
				[11, -6],
				[0, -7]
			]],
			[2, [
				[-12, -1],
				[-4, -5],
				[4, -4],
				[12, -3],
				[22, -1],
				[12, 0],
				[2, 1],
				[-6, 4],
				[-13, 5]
			]],
			[5, [
				[4, 1],
				[12, 0],
				[24, 1],
				[26, 3],
				[22, 4],
				[14, 3],
				[8, 5],
				[5, 9],
				[1, 12],
				[-7, 14],
				[-6, 7]
			]]
		],
		nose: [
			[23, -4],
			[27, -4],
			[29, -2],
			[28, 1],
			[25, 1]
		],
		wrinkles: [[15, -3], [18, -2]],
		lip: [
			[27, 3],
			[22, 4],
			[14, 3],
			[8, 5],
			[5, 8]
		],
		fangs: [
			[
				23,
				6,
				3
			],
			[
				19,
				2,
				2
			],
			[
				16,
				3,
				2
			],
			[
				13,
				2,
				2
			],
			[
				10,
				2,
				2
			]
		],
		lipY: 4,
		jaw: {
			at: [4, 8],
			rest: .1,
			tone: 3,
			p: [
				[-3, -1],
				[9, 0],
				[19, -1],
				[20, 1],
				[17, 4],
				[8, 6],
				[-1, 6]
			],
			teeth: [
				[
					17,
					5,
					2
				],
				[
					13,
					2,
					2
				],
				[
					10,
					2,
					2
				],
				[
					7,
					2,
					2
				]
			]
		}
	},
	lion: {
		neck: [16, 13],
		at: [43, -64],
		ear: "round",
		eye: [9, -5],
		eyeMap: "lion",
		iris: ["#ffd84f", "#d3922a"],
		shape: [
			[-13, -3],
			[-8, -12],
			[1, -14],
			[8, -12],
			[14, -9],
			[22, -8],
			[27, -6],
			[28, -1],
			[26, 4],
			[20, 5],
			[13, 4],
			[9, 7],
			[4, 11],
			[-5, 13],
			[-13, 7]
		],
		planes: [
			[4, [
				[-8, -12],
				[1, -14],
				[8, -12],
				[14, -9],
				[22, -8],
				[21, -5],
				[12, -6],
				[2, -9]
			]],
			[2, [
				[-13, 1],
				[-6, 3],
				[2, 5],
				[8, 7],
				[4, 11],
				[-5, 13],
				[-13, 7]
			]],
			[5, [
				[13, -1],
				[18, -3],
				[24, -3],
				[28, -1],
				[26, 4],
				[20, 5],
				[13, 4],
				[11, 2]
			]],
			[5, [
				[5, 0],
				[12, 0],
				[11, 2],
				[6, 3]
			]]
		],
		nose: [
			[22, -8],
			[27, -7],
			[28, -4],
			[25, -2],
			[22, -4]
		],
		whiskers: [
			[17, 1],
			[20, 0],
			[19, 3]
		],
		lip: [
			[26, 4],
			[20, 5],
			[13, 4],
			[9, 7],
			[6, 9]
		],
		fangs: [
			[
				23,
				7,
				3
			],
			[
				19,
				2,
				2
			],
			[
				16,
				2,
				2
			],
			[
				13,
				2,
				2
			]
		],
		lipY: 5,
		jaw: {
			at: [4, 9],
			rest: .1,
			tone: 4,
			p: [
				[-3, 0],
				[9, 0],
				[20, -1],
				[22, 2],
				[20, 6],
				[12, 8],
				[-1, 7]
			],
			teeth: [
				[
					18,
					6,
					3
				],
				[
					14,
					2,
					2
				],
				[
					11,
					2,
					2
				],
				[
					8,
					2,
					2
				]
			]
		}
	},
	...HEADS,
	...HEADS_B
};
const LX = L[0];
const LY = Math.sign(L[1]);
const REST = {
	dx: 0,
	dy: 0,
	tilt: 0,
	head: 0,
	hx: 0,
	hy: 0,
	jaw: 0,
	tail: 0,
	paw: [0, 0],
	far: [0, 0],
	rear: [
		0,
		0,
		0
	],
	rearFar: [
		0,
		0,
		0
	],
	brow: 0,
	blink: 0,
	turn: 1,
	lick: 0
};
const flat = (foe) => {
	const B = foe.bodyData || BODY[foe.body], D = foe.headData || HEAD[foe.head], dy = 1 - Math.max(...[
		B.hip,
		B.mid,
		B.chest
	].map((v) => v[1] + v[2]));
	return {
		dead: 1,
		dy,
		hy: -1 - Math.max(...D.shape.map((v) => v[1]), ...D.trunk && D.tusks ? D.tusks.flat().map((v) => v[1] + v[2]) : []) - D.at[1] - dy,
		hx: 5,
		head: .08,
		jaw: .3,
		tail: -.3,
		tick: 3,
		paw: [26, 0],
		far: [16, 0],
		rear: [
			-14,
			0,
			0
		],
		rearFar: [
			-20,
			0,
			0
		]
	};
};
const fallen = (g, { shift, drop = 0, flip, out }) => {
	const px = draw(g, {
		...flat(g),
		shift,
		drop,
		flip,
		out
	});
	px.fill(0, Math.min(312, 296 + drop + 1) * 400 * 4);
	return px;
};
function draw(g, pose = {}) {
	if (pose.fallen) return fallen(g, pose);
	L = [
		pose.flip ? -LX : LX,
		Math.abs(L[1]) * LY,
		L[2]
	];
	Z = (g.size || 1) * 1;
	OX = pose.shift || 0;
	OY = pose.drop || 0;
	const p = {
		...REST,
		...pose,
		...g.look?.pose?.({
			...REST,
			...pose
		})
	}, B = {
		hindX: -35,
		foreX: 21,
		hock: [-4, -15],
		seg: [
			19,
			17,
			17,
			17
		],
		shin: 1,
		...g.bodyData || BODY[g.body]
	}, D = g.headData || HEAD[g.head], out = new Layer(), k = B.leg, c = Math.cos(p.tilt), s = Math.sin(p.tilt);
	const b = (x, y) => [172 + p.dx + x * c - (y + 44) * s, 296 + p.dy - 44 + x * s + (y + 44) * c];
	const a3 = (v, r) => [...v, r];
	const [hx, hy, hr] = B.hip, [mx, my, mr] = B.mid, [cx, cy, cr] = B.chest;
	const own = PAWS_B[B.paw], flat = B.paw === "pad" || B.paw === "bear" || own, leg = (P, o, floor) => floor ? above(tube(P, o), floor) : tube(P, o);
	const spun = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
	const limb = (joints) => {
		kit.limbs.push(joints);
		g.look?.limb?.(kit, joints);
	};
	const hind = (ox, far, [rx, ry, a = 0]) => {
		const F = [172 + B.hindX + ox + rx, 296 + ry], h = b(hx - 1, hy + 3), [ux, uy] = spun(B.hock, a), [vx, vy] = spun([-1, -4], a), hock = [F[0] + ux, F[1] + uy], kn = bend(h, hock, B.seg[0], B.seg[1], -1);
		const shade = (m) => far && B.farTop ? (x, y, v, t, n) => Math.min(m ? m(x, y, v, t, n) : v, B.farTop) : m;
		out.stamp(leg([
			a3(h, 11 * k ** .5),
			a3(kn, 6.6 * k),
			a3(hock, 3.3 * k * B.shin),
			a3([F[0] + vx, F[1] + vy], 2.9 * k * B.shin)
		], {
			fur: B.fur * .5,
			mark: shade(MARKS[g.hindMark || g.legMark])
		}, flat && (ry < -6 ? 296 : F[1])), g.legCoat || g.coat, {
			far,
			edge: B.edge
		});
		foot(F, far, false, false, a);
		limb({
			top: h,
			bend: kn,
			low: hock,
			foot: F,
			far,
			spin: a
		});
	};
	const fore = (ox, far, lift) => {
		const k = B.leg * (own?.arm || 1), F = [172 + B.foreX + ox + lift[0], 296 + lift[1]], sh = b(cx + 2, cy + 7), wr = [F[0] - 1, F[1] - 8], el = bend(sh, wr, B.seg[2], B.seg[3], 1);
		const shade = (m) => far && B.farTop ? (x, y, v, t, n) => Math.min(m ? m(x, y, v, t, n) : v, B.farTop) : m;
		out.stamp(leg([
			a3(sh, 8.5 * k ** .5),
			a3(el, 5 * k),
			a3(wr, 3.3 * k * B.shin),
			a3([F[0], F[1] - 4], 3 * k * B.shin)
		], {
			fur: B.fur * .3,
			mark: shade(MARKS[g.legMark])
		}, flat && (lift[1] < -6 ? 296 : F[1])), g.legCoat || g.coat, {
			far,
			edge: B.edge
		});
		foot(F, far, lift[1] < -6, true);
		limb({
			top: sh,
			bend: el,
			low: wr,
			foot: F,
			far,
			front: true
		});
	};
	const foot = (...where) => {
		out.rim = true;
		paw(...where);
		out.rim = false;
	};
	const paw = (F, far, striking, front, a = 0) => {
		const at = (P) => P.map((v) => spun(v, a)).map(([x, y]) => [F[0] + x, F[1] + y]), coat = g.legCoat || g.coat;
		if (own) {
			own.draw({
				out,
				poly,
				blank,
				above,
				coat: g.pawCoat || coat
			}, F, far, striking, front);
			return;
		}
		if (B.paw === "hoof") {
			out.stamp(poly(poly(blank(), at([
				[-3, -7],
				[4, -7],
				[8, 0],
				[-3, 0]
			]), 2), at([
				[-2, -6],
				[2, -6],
				[4, -1],
				[-2, -1]
			]), 3), "hoof", { far });
			return;
		}
		if (B.paw === "pad") {
			out.stamp(above(tube([
				[
					F[0] - .5,
					F[1] - 12,
					7.2
				],
				[
					F[0] + .5,
					F[1] - 6,
					8.2
				],
				[
					F[0] + 1,
					F[1] - 3,
					9
				]
			], { mark: (x, y, v, t, n) => {
				const top = Math.min(v, far && B.farTop || 3), m = MARKS[g.legMark];
				return m ? Math.min(top, m(x, y, top, t, n)) : top;
			} }), F[1]), coat, {
				far,
				line: false
			});
			for (const [x, w] of [
				[1, 3],
				[5, 3],
				[8.4, 2]
			]) out.stamp(poly(poly(blank(), at([
				[x, 0],
				[x, -2.6],
				[x + .8, -3.6],
				[x + w - .8, -3.6],
				[x + w, -2.6],
				[x + w, 0]
			]), 3), at([
				[x, -2],
				[x + .8, -3.6],
				[x + w - .8, -3.6],
				[x + w, -2]
			]), 4), "bone", {
				line: false,
				far
			});
			return;
		}
		if (B.paw === "bear") {
			const T = poly(poly(blank(), at([
				[-7, 0],
				[-7, -5],
				[-4, -9],
				[5, -9],
				[11, -6],
				[13, -3],
				[13, 0]
			]), 3), at([
				[-3, -8],
				[5, -9],
				[11, -6],
				[4, -6]
			]), 4);
			for (const x of [4, 9]) poly(T, at([
				[x, -5],
				[x + 1.1, -4],
				[x + 1.1, 0],
				[x, 0]
			]), 1);
			out.stamp(T, coat, { far });
			const reach = striking ? 6 : 3.4, drop = striking ? 5 : .6;
			for (const x of [
				1,
				6,
				11
			]) {
				const claw = blank(), shade = (u) => u < .35 ? 3 : 5;
				for (let q = 0; q <= 12; q++) {
					const u = q / 12, X = x + reach * u, Y = -3.4 + (3.4 + drop) * u * u;
					poly(claw, at([
						[X - .1, Y - .5],
						[X + 1.9 - 1.1 * u, Y - .5],
						[X + 1.9 - 1.1 * u, Y + .6],
						[X - .1, Y + .6]
					]), shade(u));
				}
				out.stamp(claw, "bone", {
					line: false,
					far: far * 3
				});
			}
			return;
		}
		const cat = B.paw === "cat", f = (P) => P.map(([x, y]) => [F[0] + x, F[1] + y]), T = blank();
		poly(T, f(cat ? [
			[-5, 0],
			[-5, -4],
			[-4, -7],
			[3, -8],
			[8, -6],
			[11, -3],
			[11, 0]
		] : [
			[-3, 0],
			[-3, -4],
			[-2, -6],
			[3, -6],
			[7, -5],
			[10, -2],
			[10, 0]
		]), 3);
		poly(T, f(cat ? [
			[-3, -6],
			[3, -8],
			[8, -6],
			[10, -4],
			[4, -5]
		] : [
			[-1, -5],
			[3, -6],
			[7, -5],
			[9, -3],
			[3, -4]
		]), 4);
		const toes = cat ? [
			3,
			7,
			11
		] : [
			3,
			6,
			10
		];
		for (const x of toes.slice(0, 2)) poly(T, f([
			[x, -4],
			[x + 1.2, -4],
			[x + 1.2, 0],
			[x, 0]
		]), 1);
		out.stamp(T, g.pawCoat || g.coat, { far });
		if (striking && B.claws) {
			for (const [x, y] of [
				[8, -6.4],
				[9.6, -3.2],
				[7, -.4]
			]) {
				out.stamp(poly(blank(), f([
					[x, y - 1.3],
					[x + 3.4, y - 1.2],
					[x + 5, y + .4],
					[x + 6.2, y + 3.4],
					[x + 3.2, y + 1.9],
					[x, y + 1.4]
				]), 5), "bone", { line: false });
				out.stamp(tube([[...f([[x - 2, y]])[0], 2.2], [...f([[x + .6, y + .1]])[0], 2.1]], {
					hatch: 0,
					add: 1
				}), g.pawCoat || g.coat);
			}
			return;
		}
		toes.forEach((x, i) => {
			if (striking && !B.blunt) out.stamp(poly(blank(), f(cat ? [
				[10 - i * 3, -8 + i * 4],
				[14 - i * 3, -7 + i * 4],
				[18 - i * 3, -2 + i * 4],
				[13 - i * 3, -5 + i * 4]
			] : [
				[9 - i * 2.5, -5 + i * 3],
				[13 - i * 2.5, -4 + i * 3],
				[16 - i * 2.5, 0 + i * 3],
				[12 - i * 2.5, -2 + i * 3]
			]), 5), "bone");
			else out.stamp(poly(blank(), f(cat ? [
				[x - 2, -2],
				[x, -2],
				[x + 1, 1],
				[x - 1, 1]
			] : [
				[x - 1, -2],
				[x + 1, -2],
				[x + 2, 1],
				[x, 1]
			]), cat ? 5 : 0), "bone", {
				line: false,
				far: cat ? far : 0
			});
		});
	};
	const tail = (own = g) => {
		const g = own.tailGene || own, q = g.tailScale || 1, [x, y] = b(hx - hr + 3, hy - 5), w = p.tail, tube = (P, o) => {
			const Q = q === 1 ? P : P.map(([X, Y, R]) => [
				x + (X - x) * q,
				y + (Y - y) * q,
				R * q
			]);
			kit.tailLine ||= Q;
			return solidTube(Q, o);
		};
		if (g.tailShape) {
			if (g.tailShape.length) out.stamp(tube(g.tailShape.map(([dx, dy, r, sx = 0, sy = 0]) => [
				x + dx + sx * w,
				y + dy + sy * w,
				r
			]), {
				hatch: 0,
				fur: g.tailFur,
				mark: MARKS[g.tailMark]
			}), g.tailCoat || g.coat);
			return;
		}
		if (g.tail === "cat") {
			out.stamp(tube([
				[
					x + 1,
					y,
					3.6
				],
				[
					x - 14,
					y + 12 - w * 10,
					3
				],
				[
					x - 27,
					y + 12 - w * 22,
					2.8
				],
				[
					x - 33 + w * 6,
					y - 2 - w * 34,
					2.6
				],
				[
					x - 28 + w * 8,
					y - 13 - w * 36,
					2.2
				]
			], {
				hatch: 0,
				mark: MARKS[g.tailMark]
			}), g.coat);
			return;
		}
		if (g.tail === "stub") {
			out.stamp(tube([
				[
					x + 3,
					y - 1,
					4
				],
				[
					x - 3,
					y + 2 - w * 8,
					4
				],
				[
					x - 6,
					y + 6 - w * 12,
					2
				]
			], { fur: 1.5 }), g.tailCoat || g.coat);
			return;
		}
		if (g.tail === "cord") {
			const e = [x - 9 + w * 4, y + 27 - w * 26];
			out.stamp(tube([
				[
					x + 2,
					y,
					2.6
				],
				[
					x - 6,
					y + 12 - w * 10,
					1.8
				],
				a3(e, 1.6)
			], { hatch: 0 }), g.coat);
			out.stamp(tube([
				a3(e, 1.8),
				[
					e[0] - 1,
					e[1] + 5,
					2.6
				],
				[
					e[0] - 2,
					e[1] + 10,
					.8
				]
			], { fur: 1 }), g.mane || g.coat);
			return;
		}
		if (g.tail === "plume") {
			out.stamp(tube([
				[
					x + 2,
					y,
					5
				],
				[
					x - 11,
					y - 9 - w * 10,
					9
				],
				[
					x - 18,
					y - 28 - w * 14,
					12
				],
				[
					x - 10 + w * 10,
					y - 46 - w * 8,
					9
				],
				[
					x - 3 + w * 14,
					y - 50,
					2
				]
			], {
				fur: 3.4,
				mark: MARKS[g.tailMark]
			}), g.coat);
			return;
		}
		if (g.tail === "brush") out.stamp(tube([
			[
				x,
				y,
				4
			],
			[
				x - 11,
				y + 5 - w * 12,
				6.5
			],
			[
				x - 19,
				y + 17 - w * 26,
				7
			],
			[
				x - 23 + w * 3,
				y + 32 - w * 44,
				1.5
			]
		], {
			fur: 2,
			belly: .45
		}), g.coat);
		else {
			const e = [x - 27 + w * 6, y + 2 - w * 34];
			out.stamp(tube([
				[
					x + 1,
					y,
					3
				],
				[
					x - 13,
					y + 13 - w * 10,
					2.3
				],
				[
					x - 25,
					y + 14 - w * 22,
					2
				],
				[...e, 2]
			], { hatch: 0 }), g.coat);
			out.stamp(tube([
				[
					e[0] + 1,
					e[1] + 2,
					3
				],
				[
					e[0] - 2,
					e[1] - 4,
					4.4
				],
				[
					e[0] - 1,
					e[1] - 11,
					1
				]
			], { fur: 1.6 }), g.mane || g.coat);
		}
	};
	const M = g.mut || [], glow = Math.sin((p.tick || 0) * .35) > 0 ? 0 : 1;
	const back = (t) => {
		const S = spline([
			a3(b(hx, hy), hr),
			a3(b(mx, my), mr),
			a3(b(cx, cy), cr)
		]), q = S[Math.round(t * (S.length - 1))];
		return [
			q[0],
			q[1] - q[2],
			q[2]
		];
	};
	const kit = {
		out,
		tube,
		poly,
		blank,
		spline,
		b,
		back,
		a3,
		p,
		B,
		D,
		g,
		zx,
		zy,
		limbs: [],
		memo: {},
		tick: p.tick || 0
	};
	g.look?.rear?.(kit);
	if (g.look?.tail) g.look.tail(kit);
	else if (M.includes("stinger")) {
		const [x, y] = b(hx - hr + 4, hy - 4), w = p.tail, P = [
			[
				x,
				y,
				5.5
			],
			[
				x - 14,
				y - 6,
				5
			],
			[
				x - 21,
				y - 21,
				4.6
			],
			[
				x - 16 + w * 12,
				y - 36,
				4.2
			],
			[
				x - 2 + w * 30,
				y - 44 + w * 8,
				3.6
			]
		], S = spline(P, 40);
		for (let i = 0; i < S.length; i += 15) out.stamp(tube([[
			S[i][0],
			S[i][1],
			S[i][2]
		], [
			S[Math.min(i + 5, S.length - 1)][0],
			S[Math.min(i + 5, S.length - 1)][1],
			S[i][2] - .4
		]], { hatch: 0 }), "chitin");
		const e = P[4];
		out.stamp(tube([[
			e[0] + 3,
			e[1],
			4.4
		], [
			e[0] + 8,
			e[1] + 2,
			3.6
		]], {
			hatch: 0,
			add: glow
		}), "venom");
		out.stamp(poly(blank(), [
			[e[0] + 9, e[1] - 2],
			[e[0] + 19, e[1] + 8],
			[e[0] + 8, e[1] + 5]
		], 5), "bone");
	} else tail();
	g.look?.cut?.(kit, b(hx - hr + 3, hy - 5));
	if (M.includes("spines")) for (let i = 0; i < 8; i++) {
		const [x, y] = back(.06 + i * .125), n = 9 + 7 * Math.sin((i + 1) / 9 * Math.PI);
		out.stamp(poly(poly(blank(), [
			[x - 3, y + 5],
			[x - 6, y - n],
			[x + 4, y + 5]
		], 3), [
			[x - 3, y + 5],
			[x - 6, y - n],
			[x - 1, y + 5]
		], 5), "bone");
	}
	g.look?.behind?.(kit);
	const apart = B.apart ?? 13, farTone = B.farTone ?? 1;
	const [wide, low] = B.reach || [1, 1], up = B.paw === "hoof" || B.paw === "pad" ? Math.min(1, Math.max(0, -p.tilt / .3)) : 0, stride = (P) => [P[0] * wide, P[1] * (low + (1 - low) * up)], kick = ([x, y, a]) => {
		const long = (B.seg[0] + B.seg[1]) / 36;
		return [
			x * long,
			y * long,
			a
		];
	};
	out.leg = true;
	hind(apart, farTone, kick(p.rearFar));
	fore(apart - 1, farTone, stride(p.far));
	out.leg = false;
	if (B.humps) humps(kit, g.coat);
	const trunk = tube([
		a3(b(hx, hy), hr),
		a3(b(mx, my), mr),
		a3(b(cx, cy), cr)
	], {
		belly: B.belly,
		fur: B.fur,
		mark: MARKS[g.mark] || (g.saddle ? (x, y, v, t, n) => n < -.35 + (x * 3 + y) % 5 * .05 ? Math.max(1, v - 1) : v : null)
	});
	out.stamp(trunk, g.coat);
	const torso = D.flow ? DEPTH.map((z, i) => trunk[i] < 0 ? -1 : z) : null;
	for (const [P, coat, fur] of g.shag || []) out.stamp(tube(P.map(([x, y, r]) => a3(b(x, y), r)), {
		fur,
		mark: MARKS.shaggy
	}), coat, { line: false });
	if (g.ridge) for (let i = 0; i < 9; i++) {
		const [x, y] = back(.42 + i * .068);
		out.stamp(poly(blank(), [
			[x - 3, y + 4],
			[x - 6, y - g.ridge],
			[x + 3, y + 3]
		], 1 + i % 2), g.ridgeCoat || g.mane || g.coat, { line: false });
	}
	if (M.includes("plates")) for (let i = 0; i < 6; i++) {
		const [x, y, R] = back(.05 + i * .17);
		out.stamp(tube([
			[
				x - 3,
				y + R * .75,
				4
			],
			[
				x - 1,
				y + R * .3,
				6.5
			],
			[
				x + 2,
				y + 1,
				5.5
			]
		], { hatch: 0 }), "chitin");
	}
	if (M.includes("venom")) for (const V of [[
		[-24, -47],
		[-14, -41],
		[-8, -45],
		[4, -39],
		[14, -44]
	], [
		[-12, -41],
		[-6, -34],
		[3, -33]
	]]) {
		const T = blank();
		spline(V.map((v) => [...b(...v), 1])).forEach((q) => {
			const i = (zy(q[1]) | 0) * 400 + (zx(q[0]) | 0);
			T[i] = 3 + glow;
		});
		out.stamp(T, "venom", { line: false });
	}
	if (M.includes("lights")) for (let i = 0; i < 7; i++) {
		const [x, y, R] = back(.08 + i * .14);
		out.stamp(tube([[
			x,
			y + R * (i % 2 ? .75 : 1.1),
			i % 2 ? 2.4 : 3.6
		], [
			x + 1,
			y + R * (i % 2 ? .75 : 1.1),
			i % 2 ? 2.4 : 3.6
		]], {
			hatch: 0,
			add: (i + ((p.tick || 0) >> 2)) % 3 ? 1 : 3
		}), "glow", { line: false });
	}
	g.look?.body?.(kit);
	out.leg = true;
	hind(-4, 0, kick(p.rear));
	if (g.look?.sever) g.look.sever(kit, (lift) => fore(-3, 0, lift), stride(p.paw));
	else fore(-3, 0, stride(p.paw));
	out.leg = false;
	for (const [P, coat, fur] of g.skirt || []) out.stamp(tube(P.map(([x, y, r]) => a3(b(x, y), r)), {
		fur,
		belly: 2,
		mark: MARKS.shaggy
	}), coat, { line: false });
	for (const { line, n, len, w, coat, tones } of g.drape || []) {
		const S = spline(line.map(([x, y]) => a3(b(x, y), 1)), 20), sway = Math.sin((p.tick || 0) * .2) * .6;
		for (let i = 0; i < n; i++) {
			const q = i * 7 % n, u = q / (n - 1), r = Math.abs(Math.sin(q * 12.9898) * 43758.5) % 1, [x, y] = S[Math.round(u * (S.length - 1))], rise = 2 + r * 97 % 1 * len * .55, long = rise + len * (.72 + r * .5) * (1 - .35 * (2 * u - 1) ** 2), W2 = w * (.8 + r * .4), end = Math.min(293, y + long - rise);
			out.stamp(poly(poly(blank(), [
				[x, y - rise],
				[x + W2, y + len * .2],
				[x + W2 * .7, y + len * .5],
				[x - W2 * .3 + sway, end],
				[x - W2 * .8, y + len * .45],
				[x - W2 * .7, y + len * .1]
			], tones[q % tones.length]), [
				[x, y - rise],
				[x + W2 * .3, y + len * .15],
				[x - W2 * .3, y + len * .7],
				[x - W2 * .6, y + len * .2]
			], Math.min(5, tones[q % tones.length] + 1)), coat, { line: false });
		}
	}
	if (B.quills) quills(kit, B.quills);
	if (B.shell) shell(kit, g.coat, MARKS.shell);
	g.look?.over?.(kit);
	const [ax, ay] = D.at, N = b(cx + 4, cy - 5), A = b(ax, ay), [bowX, bowY] = D.bow || [0, 0];
	A[0] += p.hx;
	A[1] += p.hy;
	if (D.comb) {
		const m = Math.hypot(A[0] - N[0], A[1] - N[1]), ux = (A[1] - N[1]) / m, uy = (N[0] - A[0]) / m;
		out.stamp(tube([
			[...N, D.neck[0]],
			[
				lerp(N[0], A[0], .55),
				lerp(N[1], A[1], .5),
				(D.neck[0] + D.neck[1]) / 2
			],
			[
				A[0] - 4,
				A[1] - 3,
				D.neck[1]
			]
		].map(([x, y, r]) => [
			x + ux * r,
			y + uy * r,
			D.comb.r
		]), {
			fur: 1.2,
			mark: MARKS[D.comb.mark]
		}), g.comb || D.comb.coat, { line: false });
	}
	const worn = MARKS[g.neckMark], run = g.neckFade && RUNS.has(g.mark) && g.mark !== g.neckMark && MARKS[g.mark];
	const nape = run ? (x, y, v, t, n) => t < .5 ? run(x, y, v, t, n) : worn ? worn(x, y, v, t, n) : v : worn && g.neckFade && RUNS.has(g.neckMark) && g.mark !== g.neckMark ? (x, y, v, t, n) => t > .3 + Math.abs(Math.sin((x >> 2) * 12.9 + (y >> 2) * 78.2)) * .4 ? worn(x, y, v, t, n) : v : worn;
	const throat = tube([
		a3(N, D.neck[0]),
		a3([lerp(N[0], A[0], .55) + bowX, lerp(N[1], A[1], .5) + bowY], (D.neck[0] + D.neck[1]) / 2 * (D.slim || 1)),
		a3([A[0] - 5 * p.turn, A[1] + 3], D.neck[1])
	], {
		inside: torso,
		fur: g.mane && !g.neck || D.flow && !B.fur ? 0 : B.neckFur || 2.2,
		belly: g.neck || D.flow ? 2 : .62,
		mark: nape
	});
	out.stamp(throat, g.neck || g.coat, { line: false });
	if (g.neckFade) out.fade(throat, g.neckFade, [N, A].map(([x, y]) => [zx(x), zy(y)]), D.neck[0] * Z);
	if (g.tufts) {
		const S = spline([
			...[
				0,
				.2,
				.4,
				.6,
				.8,
				.95
			].map(back),
			[
				N[0] + 6,
				N[1] - D.neck[0] - 2,
				1
			],
			[
				A[0] - 14,
				A[1] - 12,
				1
			]
		], 6);
		S.forEach(([x, y], i) => {
			const r = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1;
			if (r < .3 || i > S.length * .72) return;
			const n = 4 + r * 5, up = 1 + r * 3.4;
			out.stamp(poly(poly(blank(), [
				[x - 3.4, y + 2],
				[x - n - 1, y - up - .6],
				[x - 1, y - .6],
				[x + 2, y + 1.4]
			], 4), [
				[x - 4 - r * 2, y + 6 + r * 9],
				[x - 1.4, y + .6],
				[x + .4, y + .6]
			], r > .6 ? 2 : 3), g.neck || g.coat, { line: false });
		});
	}
	if (g.crest) {
		const P = (g.crestAt || [
			.5,
			.72,
			.9
		]).map(back), up = [N[0] - 7, N[1] - 11], top = g.crestTop ? [A[0] + g.crestTop[0], A[1] + g.crestTop[1]] : [A[0] - 13, A[1] - 6], S = spline([
			...P,
			a3(up, 1),
			a3(top, 1)
		], 8);
		S.forEach(([x, y], i) => {
			const n = 6 + i * 5 % 4, m = Math.min(1, (i + 2) / 5);
			out.stamp(poly(blank(), [
				[x - 2, y + 4],
				[x - n * m - 2, y - 1.5 * m],
				[x - n * m * .4, y - (2 + i * 7 % 3 + (g.crestUp || 0) * i / S.length) * m],
				[x + 4, y + 1]
			], i % 4 ? 2 : 3), g.crest, { line: false });
		});
		if (g.crestShade) S.forEach(([x, y], i) => {
			const n = 6 + i * 5 % 4, m = Math.min(1, (i + 2) / 5), q = i * 3 % 5;
			if (q < 3) out.stamp(poly(blank(), [
				[x, y + (q ? 3 : 0)],
				[x - n * m * .8, y - (q ? .4 : 1.6) * m],
				[x - n * m * .3, y - (q ? 1 : 2.4) * m],
				[x + 1.6, y + (q ? 1.4 : -.6)]
			], q ? 1 : 4), g.crest, { line: false });
		});
	}
	const hc = Math.cos(p.head + p.tilt), hs = Math.sin(p.head + p.tilt), h = ([x, y]) => [A[0] + (x * hc - y * hs) * p.turn, A[1] + x * hs + y * hc];
	if (p.out) {
		const spot = ([x, y]) => [zx(x), zy(y)];
		Object.assign(p.out, {
			head: spot(h([4, 0])),
			eye: spot(h(D.eye)),
			body: spot(b(mx, my)),
			legs: spot([172 + B.foreX - 3, 282]),
			tail: spot(b(hx - hr - 5, hy))
		});
	}
	if (p.out) p.out.mouth = h(D.trunk ? D.trunk.at(-1) : D.lip[0]).map((v, i) => (i ? zy : zx)(v));
	if (/Mane(>|$)/.test(g.mane)) {
		const ring = (R, n, tone, ox, oy, depth, turn) => {
			const P = [];
			for (let i = 0; i < n * 2; i++) {
				const a = i / (n * 2) * Math.PI * 2 + turn, r = i % 2 ? R - depth : R * (1 + .08 * Math.sin(i * 2.4));
				P.push(h([ox + Math.cos(a) * r * .92, oy + Math.sin(a) * r * 1.08]));
			}
			return [P, tone];
		};
		const T = blank();
		for (const [P, t] of [
			ring(29, 15, 1, -11, 7, 6, .1),
			ring(25, 14, 2, -11, 5, 6, .3),
			ring(20, 12, 3, -10, 2, 5, 0),
			ring(15, 11, 4, -9, -2, 5, .2)
		]) poly(T, P, t);
		out.stamp(T, g.mane);
	}
	const horns = (far) => {
		for (const { ramp, tubes, shift, farTubes } of D.horns || []) for (const P of far && farTubes || tubes) out.stamp(tube(P.map(([x, y, q]) => a3(h([x + (far ? shift[0] : 0), y + (far ? shift[1] : 0)]), q)), {
			hatch: 0,
			mark: ramp === "horn" ? MARKS.rings : null
		}), ramp, { far });
	};
	const palm = (far) => {
		if (!D.palm) return;
		const T = blank();
		for (const [t, P] of far ? D.palm.far : D.palm.near) poly(T, P.map(h), t);
		out.stamp(T, "antler", { far });
	};
	const ear = (ox, far) => {
		if (g.look?.ear) {
			g.look.ear({
				...kit,
				h
			}, ox, far);
			return;
		}
		const T = blank();
		if (D.earShape) {
			poly(T, D.earShape[0].map((v) => h([v[0] + ox, v[1]])), 3);
			poly(T, D.earShape[1].map((v) => h([v[0] + ox, v[1]])), D.earTone ?? 1);
			for (const [t, P] of D.earPlanes || []) poly(T, P.map((v) => h([v[0] + ox, v[1]])), t);
			out.stamp(T, g.headCoat || g.coat, { far });
			return;
		}
		if (D.ear === "wolf") {
			poly(T, [
				[-10, -7],
				[-9, -23],
				[-6, -21],
				[2, -10]
			].map((v) => h([v[0] + ox, v[1]])), 3);
			poly(T, [
				[-7, -9],
				[-7, -19],
				[-1, -10]
			].map((v) => h([v[0] + ox, v[1]])), 1);
		} else {
			poly(T, [
				[-9, -9],
				[-10, -16],
				[-6, -19],
				[-1, -18],
				[1, -12]
			].map((v) => h([v[0] + ox, v[1]])), 3);
			poly(T, [
				[-7, -11],
				[-7, -15],
				[-3, -16],
				[-2, -12]
			].map((v) => h([v[0] + ox, v[1]])), 1);
		}
		out.stamp(T, g.headCoat || g.coat, { far });
	};
	g.look?.nape?.({
		...kit,
		h
	});
	if (!D.earOver) ear(D.earGap ?? 7, 1);
	horns(1);
	palm(1);
	if (M.includes("venom")) out.stamp(tube([
		a3(h([-6, 11]), 5),
		a3(h([1, 14]), 6.5),
		a3(h([7, 10]), 4)
	], {
		hatch: 0,
		add: glow
	}), "venom");
	const J = D.jaw, open = Math.min(1, Math.max(0, p.jaw) / .3), ja = J.rest * open + p.jaw, jc = Math.cos(ja), js = Math.sin(ja), j = ([x, y]) => h([J.at[0] + x * jc - y * js, J.at[1] - (D.shut ?? 3) * (1 - open) + x * js + y * jc]);
	const tooth = (to, x, y, len0, w0) => {
		const T = blank(), size = D.toothSize || 1, len = len0 * size, w = w0 * size * (D.toothWide || 1);
		for (let q = 0, n = Math.abs(len) * 2 * 1; q <= n; q++) {
			const u = q / n, half = w / 2 * 1 * (1 - u) ** .8, [cx, cy] = to([x - 1.5 * u * u, y + len * u]);
			for (let a = -half; a <= half; a += .5) {
				const X = Math.round(zx(cx) + a), Y = Math.round(zy(cy));
				if (X >= 0 && Y >= 0 && X < 400 && Y < 312) T[Y * 400 + X] = 5;
			}
		}
		out.rim = true;
		out.stamp(T, "bone", { line: false });
		out.rim = false;
	};
	out.stamp(poly(blank(), [
		h([5, 2]),
		h([D.fangs[0][0] + 2, D.lipY - 3]),
		j([J.teeth[0][0] + 2, 2]),
		j([0, 3])
	], 0), "mouth", { line: false });
	if (D.tongue) {
		if (p.jaw > .2) out.stamp(tube(D.tongue.map(([x, y, r]) => a3(j([x, y - p.jaw * x * .5]), r)), {
			hatch: 0,
			add: 1
		}), "mouth", { line: false });
	} else if (p.jaw > .2 && !D.trunk) out.stamp(poly(blank(), [
		j([3, -3]),
		j([10, -4]),
		j([15, -2]),
		j([15, 1]),
		j([3, 1])
	], 3), "mouth", { line: false });
	out.stamp(poly(blank(), J.p.map(j), J.tone), g.face || g.coat);
	if (g.beard) out.stamp(tube([
		a3(j([4, 4]), 5),
		a3(j([3, 14]), 4.5),
		a3(j([1, 23]), 1)
	], { fur: 2 }), g.beard);
	if (open > .3 && !D.flat && !D.bare && !D.underLip) [
		[
			J.teeth[0][0],
			5.5,
			3
		],
		[
			J.teeth[0][0] - 5,
			2.6,
			1.4
		],
		[
			J.teeth[0][0] - 9,
			2.6,
			1.4
		]
	].filter(([x]) => x > (D.gum ?? -99)).forEach(([x, len, w]) => tooth(j, x, 0, -len, w));
	const tusks = () => {
		out.rim = true;
		for (const [set, add] of [[!D.trunk && D.farTusks, 0], [D.tusks, 2]]) for (const P of set || []) out.stamp(tube(P.map(([x, y, q]) => a3(h([x, y]), q)), {
			hatch: 0,
			add
		}), "bone");
		out.rim = false;
	};
	if (D.underLip) tusks();
	const T = poly(blank(), D.shape.map(h), 3);
	for (const [t, P] of D.planes) poly(T, P.map(h), t);
	if (D.headMark) for (const [t, P] of D.headMark) poly(T, P.map(h), t);
	out.stamp(T, g.face || g.coat);
	if (D.skin) {
		const T = blank();
		for (const [t, P] of D.skin[1]) poly(T, P.map(h), t);
		out.stamp(T, D.skin[0], { line: false });
	}
	const dots = (P, tone) => {
		const T = blank();
		for (const [x, y] of P) T[(zy(y) | 0) * 400 + (zx(x) | 0)] = tone;
		out.stamp(T, g.headCoat || g.coat, { line: false });
	};
	dots(spline(D.lip.map((v) => [...h(v), 1])), 0);
	if (D.bare) {} else if (D.flat) {
		out.rim = true;
		if (open > .3) for (const [to, x, y, n] of [
			[
				h,
				D.flat[0],
				D.lipY,
				3
			],
			[
				h,
				D.flat[0] - 3,
				D.lipY,
				3
			],
			[
				j,
				D.flat[1],
				1,
				-3
			],
			[
				j,
				D.flat[1] - 3,
				1,
				-3
			]
		]) out.stamp(poly(blank(), [
			to([x - 1.4, y]),
			to([x + 1.4, y]),
			to([x + 1.4, y + n]),
			to([x - 1.4, y + n])
		], 4), "bone");
	} else if (D.underLip) {} else if (open > .3) {
		const f = D.fangs[0][0];
		for (const [x, len, w] of [
			[
				f - 1,
				8.5,
				3.6
			],
			[
				f - 6,
				3,
				1.5
			],
			[
				f - 10,
				3.4,
				1.5
			],
			[
				f - 14,
				2.6,
				1.4
			]
		].filter(([x]) => x > (D.gum ?? -99))) tooth(h, x, D.lipY, len, w);
	} else if (!D.tucked) {
		tooth(h, D.fangs[0][0] - 2, D.lipY, 4.5, 3.4);
		tooth(h, D.fangs[2][0] - 1, D.lipY, 2, 2.2);
	}
	out.rim = false;
	if (p.lick > 0 && !D.tongue) {
		const [a, c] = D.lip, l = p.lick;
		out.stamp(tube([
			a3(h([c[0], c[1]]), 1.6),
			a3(h([a[0] - 1, a[1] + 1]), 2.2),
			a3(h([a[0] + 6 * l, a[1] + 3 * l]), 2.5),
			a3(h([a[0] + 9 * l, a[1] + 1.5 * l]), 1.9)
		], {
			hatch: 0,
			add: 1
		}), "mouth");
	}
	if (D.whiskers) dots(D.whiskers.map(h), 2);
	if (D.wrinkles) dots(D.wrinkles.flatMap(([x, y]) => [
		h([x, y]),
		h([x + .6, y + 1]),
		h([x + 1.2, y + 2])
	]), 1);
	if (!D.earOver) ear(0, 0);
	if (!D.crown) horns(0);
	palm(0);
	if (D.lock) {
		const T = blank();
		for (const [t, P] of D.lock) poly(T, P.map(h), t);
		out.stamp(T, g.mane);
	}
	for (const [x, y, dx, dy, w] of D.bristles || []) out.stamp(poly(blank(), [
		[x - w, y + 1],
		[x + dx, y + dy],
		[x + w, y]
	].map(h), 4), "bone", { line: false });
	if (D.crown) out.stamp(tube(D.crown.map(([x, y, q]) => a3(h([x, y]), q)), { fur: 2.4 }), g.mane);
	if (D.crown) horns(0);
	if (D.trunk) {
		const u = Math.min(1, p.jaw * 1.6), P = D.trunk.map(([x, y, q], i) => a3(h([x + i * i * 1.6 * u, y - i * i * 3.2 * u]), q));
		for (const q of P) q[1] = Math.min(q[1], 296 - q[2] - 1);
		if (D.farTusks) {
			out.rim = true;
			for (const Q of D.farTusks) out.stamp(tube(Q.map(([x, y, q]) => a3(h([x, y]), q)), {
				hatch: 0,
				add: 1
			}), "bone", { far: 1 });
			out.rim = false;
		}
		out.stamp(tube(P, {
			hatch: 0,
			mark: MARKS.wrinkles
		}), g.headCoat || g.coat);
	}
	if (!D.underLip) tusks();
	if (D.earOver) ear(0, 0);
	if (D.nose.length) out.stamp(poly(blank(), D.nose.map(h), 0), g.headCoat || g.coat, { line: false });
	g.look?.head?.({
		...kit,
		h,
		j,
		tooth
	});
	const px = /* @__PURE__ */ new Uint8ClampedArray(499200), RGB = {}, get = (n) => RGB[n] ||= PAL(n).map(hex$1);
	const put = (x, y, col) => {
		x = Math.round(x);
		y = Math.round(y);
		if (x < 0 || y < 0 || x >= 400 || y >= 312) return;
		const i = (y * 400 + x) * 4;
		px[i] = col[0];
		px[i + 1] = col[1];
		px[i + 2] = col[2];
		px[i + 3] = 255;
	};
	for (let i = 0; i < 124800; i++) if (out.t[i] >= 0) put(i % 400, i / 400 | 0, get(out.ramps[out.r[i]])[out.t[i]]);
	const solid = (x, y) => x >= 0 && y >= 0 && x < 400 && y < 312 && out.t[y * 400 + x] >= 0, ink = get(g.coat)[0];
	for (let y = 0; y < 312; y++) for (let x = 0; x < 400; x++) if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) put(x, y, ink);
	const eye0 = h(D.eye), ex = zx(eye0[0]), ey = zy(eye0[1]), E = EYE[D.eyeMap], col = {
		K: hex$1("#120d1c"),
		A: hex$1((g.iris || D.iris)[0]),
		D: hex$1((g.iris || D.iris)[1]),
		P: hex$1("#120d1c"),
		W: hex$1("#fffbe8")
	};
	if (p.dead) for (let i = -3; i <= 3; i++) for (const s of [1, -1]) for (const w of [0, 1]) put(ex + i + w, ey + i * s, col.K);
	else for (let y = -7; y <= 7; y++) for (let x = -9; x <= 9; x++) {
		const X = Math.round(ex) + x, Y = Math.round(ey) + y, m = x * (p.turn < 0 ? -1 : 1), u = Math.round((m * hc + y * hs) / 1) + 5, v = Math.round((-m * hs + y * hc) / 1) + 3, q = E[v]?.[u];
		if (q && q !== ".") put(X, Y, q !== "K" && (p.blink || p.glare && !/[^.K]/.test(E[v - 1] || "")) ? col.K : col[q]);
	}
	g.look?.paint?.({
		...kit,
		h,
		px,
		zx,
		zy,
		put,
		hex: hex$1,
		solid
	});
	return px;
}
const EXTRA = {
	rim: Array(6).fill("#0d0910"),
	venom: [
		"#12302c",
		"#1c5a43",
		"#2f9150",
		"#6ccb4f",
		"#bdf06a",
		"#f3ffc0"
	],
	chitin: [
		"#1d1426",
		"#3d2440",
		"#6a3a55",
		"#985a66",
		"#c98a7c",
		"#efc6a4"
	],
	glow: [
		"#10284a",
		"#1b5c8c",
		"#2aa3c4",
		"#5fe0e0",
		"#b4fff0",
		"#ffffff"
	],
	mouth: [
		"#2a0d1e",
		"#4d1530",
		"#8d2741",
		"#cf5462",
		"#ee8d86",
		"#ffc4b0"
	],
	bone: [
		"#3a3048",
		"#6b6072",
		"#a89ca0",
		"#d8cec2",
		"#f2ecdc",
		"#fffbee"
	]
};
EXTRA.hoof = [
	"#120e18",
	"#241c28",
	"#3a2f38",
	"#584a4e",
	"#7a6a68",
	"#a08f86"
];
EXTRA.horn = [
	"#231a20",
	"#4a3a38",
	"#7a6450",
	"#a68c68",
	"#cdb68a",
	"#ecdcb4"
];
EXTRA.antler = [
	"#2c1f22",
	"#5a4338",
	"#8a6a4c",
	"#b89468",
	"#dcc08e",
	"#f4e4ba"
];
const PAL = (n) => RAMP[n] || EXTRA[n];
const hex$1 = (h) => [
	1,
	3,
	5
].map((i) => parseInt(h.slice(i, i + 2), 16));
const BEASTS = {
	wolf: {
		name: "wolf",
		body: "wolf",
		head: "wolf",
		tail: "brush",
		coat: "wolf",
		saddle: 1
	},
	lion: {
		name: "lion",
		body: "lion",
		head: "lion",
		tail: "tuft",
		coat: "lion",
		mane: "lionMane",
		size: 1.12
	},
	liowolf: {
		name: "liowolf",
		body: "lion",
		head: "wolf",
		tail: "tuft",
		coat: "mix",
		mane: "mixMane",
		saddle: 1
	},
	venomwolf: {
		name: "venom liowolf",
		body: "lion",
		head: "wolf",
		tail: "tuft",
		coat: "mix",
		mane: "mixMane",
		saddle: 1,
		mut: ["spines", "venom"]
	},
	stingwolf: {
		name: "sting wolf",
		body: "wolf",
		head: "wolf",
		tail: "brush",
		coat: "wolf",
		saddle: 1,
		mut: ["plates", "stinger"]
	},
	glowlion: {
		name: "glow lion",
		body: "lion",
		head: "lion",
		tail: "tuft",
		coat: "lion",
		mane: "lionMane",
		mut: ["lights"]
	},
	...ANIMALS,
	...ANIMALS_B
};
// ../prototype5/unique-b.js
Object.assign(RAMP, {
	tusk: [
		"#2a2028",
		"#7c6a62",
		"#b8a48c",
		"#ded0b0",
		"#f4ead0",
		"#fffdf0"
	],
	brick: [
		"#24140f",
		"#4a2a1a",
		"#6e4326",
		"#8f5e36",
		"#b17e4e",
		"#d3a572"
	],
	plush: [
		"#3a2018",
		"#7a4a2c",
		"#a86c3e",
		"#cc9458",
		"#e6b880",
		"#f8dcb0"
	],
	toy: [
		"#3a0c18",
		"#8a1c30",
		"#c2304a",
		"#e65a68",
		"#ff9a98",
		"#ffe0dc"
	]
});
const disc = (x, y, r, n = 14) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * r]);
const loopBar = ([x, y], turn, long, r) => {
	const c = Math.cos(turn), s = Math.sin(turn), to = (u, v) => [x + u * c - v * s, y + u * s + v * c], arc = Math.PI * r, all = 2 * long + arc;
	const at = (q, out = 0) => {
		let d = (q % 1 + 1) % 1 * all;
		const R = r + out;
		if (d < long) return to(d, -R);
		d -= long;
		if (d < arc) {
			const a = d / r - Math.PI / 2;
			return to(long + Math.cos(a) * R, Math.sin(a) * R);
		}
		return to(long - (d - arc), R);
	};
	return {
		to,
		at,
		all
	};
};
const chainsaw = ({ out, poly, blank, h, tick }, root, turn, long, r, far) => {
	const { at, to, all } = loopBar(root, turn, long, r), n = Math.round(all / 6.4), T = blank(), run = tick * .5 / n;
	loop$1(n, (i) => {
		const q = (i + run * n % 1) / n;
		poly(T, [
			at(q - .3 / n),
			at(q + .12 / n, 3.6),
			at(q + .4 / n)
		].map(h), 5);
	});
	poly(T, Array.from({ length: 40 }, (_, i) => at(i / 40)).map(h), 4);
	out.rim = true;
	out.stamp(T, "bone", { far });
	out.rim = false;
	out.stamp(poly(poly(blank(), Array.from({ length: 40 }, (_, i) => at(i / 40, -.9)).map(h), 1), Array.from({ length: 40 }, (_, i) => at(i / 40, -2)).map(h), 3), "tusk", {
		far,
		line: false
	});
	out.stamp(poly(blank(), [
		to(2, -1),
		to(long - 2, -1),
		to(long - 2, .4),
		to(2, .4)
	].map(h), 5), "tusk", {
		far,
		line: false
	});
};
const eyes = [
	[3.3, 1],
	[2.45, .8],
	[4.1, .85]
];
const button = ({ out, poly, blank }, x, y, r, ramp = "toy") => {
	out.stamp(poly(poly(poly(blank(), disc(x, y, r), 1), disc(x - r * .06, y - r * .08, r * .84), 3), disc(x, y, r * .55), 2), ramp);
	for (const [dx, dy] of [
		[-1, -1],
		[1, -1],
		[-1, 1],
		[1, 1]
	]) out.stamp(poly(blank(), disc(x + dx * r * .24, y + dy * r * .24, Math.max(.7, r * .13), 6), 0), ramp, { line: false });
};
const stitches = ({ out, poly, blank }, [ax, ay], [bx, by], n, size) => {
	const m = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / m, uy = (by - ay) / m;
	loop$1(n, (i) => {
		const u = (i + .5) / n, x = ax + (bx - ax) * u, y = ay + (by - ay) * u;
		out.stamp(poly(blank(), [
			[x - uy * size - ux * .5, y + ux * size - uy * .5],
			[x - uy * size + ux * .5, y + ux * size + uy * .5],
			[x + uy * size + ux * .5, y - ux * size + uy * .5],
			[x + uy * size - ux * .5, y - ux * size - uy * .5]
		], 1), "wet", { line: false });
	});
};
const UNIQUE_B = [
	{
		id: "sawsage",
		mutation: "saw",
		part: "head",
		animals: ["boar"],
		name: "Tusksaw Massacre",
		look: {
			data: (D) => ({
				...D,
				tusks: void 0
			}),
			head: (k) => {
				const buzz = wave(k.tick, 2.6) * .025;
				chainsaw(k, [15, 3], -1.42 + buzz, 22, 3.2, 1);
				chainsaw(k, [21, 9], -.42 - buzz, 31, 4.4, 0);
			},
			paint: ({ h, put, zx, zy, hex, tick }) => loop$1(5, (i) => {
				const t = (tick * .09 + i / 5) % 1, [x, y] = h([50, -3]), c = hex(i % 2 ? "#dc3a34" : "#a81a26"), X = zx(x) - 6 + t * (14 + i * 5), Y = zy(y) - 14 * t * (1.4 - i * .2) + t * t * 34;
				if (Y < 296 + OY - 1) {
					put(X, Y, c);
					put(X + 1, Y, c);
				}
			})
		}
	},
	{
		id: "mane",
		mutation: "dread",
		part: "head",
		animals: ["lion"],
		name: "Mane Event",
		look: {
			top: 1,
			nape: ({ out, poly, blank, h, p, g, tick, D }) => {
				const open = clamp(p.jaw * 2.2, 0, 1), s = span$1(D), R = (34 + 9 * open + wave(tick, .2) * .7) * s, ramp = /Mane(>|$)/.test(g.mane) ? g.mane : "lionMane", O = [-10 * s, 1], point = (a, r) => {
					const [x, y] = h([O[0] + Math.cos(a) * r * .94, O[1] + Math.sin(a) * r]);
					return [x, Math.min(y, 294)];
				}, T = blank(), n = 19;
				for (const [far, dip, tone, turn] of [
					[
						1,
						.8,
						1,
						0
					],
					[
						.88,
						.76,
						2,
						.5
					],
					[
						.72,
						.74,
						3,
						0
					]
				]) {
					const P = [];
					loop$1(38, (i) => {
						const a = (i / 2 + turn) / n * Math.PI * 2;
						P.push(point(a, R * far * (i % 2 ? dip : 1 + .06 * Math.sin(i * 2.4))));
					});
					poly(T, P, tone);
				}
				loop$1(n, (i) => {
					const a = i / n * Math.PI * 2;
					poly(T, [
						point(a - .03, R * .52),
						point(a, R * .95),
						point(a + .035, R * .52)
					], 4);
				});
				out.stamp(T, ramp);
				for (const [a, big] of eyes) {
					const [x, y] = point(a, R * .72), r = 5.4 * s * big, lid = clamp(open * 1.5, .16, 1), oval = (q, e) => disc(0, 0, 1, 12).map(([u, v]) => [x + u * q, y + v * q * e]);
					out.stamp(poly(poly(blank(), oval(r + 1.3, Math.max(.4, lid)), 0), oval(r, lid), open > .2 ? 5 : 1), "frill", { line: false });
					if (open > .2) out.stamp(poly(poly(blank(), disc(x + 1, y, r * .62 * Math.min(1, lid)), 3), disc(x + 1.2, y, r * .3), 0), "frill", { line: false });
				}
			}
		}
	},
	{
		id: "pogo",
		mutation: "tendons",
		part: "legs",
		animals: ["goat"],
		name: "Pogoat",
		look: {
			build: (B) => ({
				...B,
				shin: .34
			}),
			pose: (p) => ({ dy: p.dy - Math.abs(Math.sin((p.tick || 0) * .32)) * 7 + 2 }),
			limb: ({ out, tube }, { bend, low, foot, far }) => {
				const P = [
					[foot[0] - 1, foot[1] - 7],
					low,
					[bend[0] + (low[0] - bend[0]) * .08, bend[1] + (low[1] - bend[1]) * .08]
				], A = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), C = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]), at = (u) => {
					const d = u * (A + C);
					const [a, b, q] = d < A ? [
						P[0],
						P[1],
						d / A
					] : [
						P[1],
						P[2],
						(d - A) / C
					];
					return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
				};
				for (const front of [0, 1]) loop$1(4, (i) => {
					const [x, y] = at((i + (front ? .55 : .05)) / 4), w = 5.4;
					out.stamp(tube(front ? [
						[
							x - w,
							y - 1.8,
							1.2
						],
						[
							x,
							y + .4,
							1.4
						],
						[
							x + w,
							y + 1.6,
							1.2
						]
					] : [[
						x + w,
						y - 1.8,
						.9
					], [
						x - w,
						y + 1.6,
						.9
					]], {
						hatch: 0,
						add: front ? 1 : -1
					}), "sinew", { far });
				});
			}
		}
	},
	{
		id: "zoom",
		mutation: "adrenal",
		part: "head",
		animals: ["housecat"],
		name: "Zoomies",
		look: {
			data: (D) => ({
				...D,
				eyeMap: "saucer",
				eye: [D.eye[0], D.eye[1] - .5]
			}),
			pose: (p) => ({
				dy: p.dy + ((p.tick || 0) % 3 ? 0 : -1),
				tail: p.tail + wave(p.tick || 0, 1.9) * .05
			}),
			tail: (k) => {
				const { out, tube, p, g } = k, [x, y] = tailRoot(k), w = p.tail;
				k.tailLine = [
					[
						x + 2,
						y,
						4.6
					],
					[
						x - 9,
						y - 2 - w * 4,
						8
					],
					[
						x - 17,
						y - 16 - w * 6,
						10.5
					],
					[
						x - 18 + w * 10,
						y - 33 - w * 6,
						10
					],
					[
						x - 12 + w * 24,
						y - 47 - w * 2,
						7
					],
					[
						x - 8 + w * 30,
						y - 55,
						1.2
					]
				];
				out.stamp(tube(k.tailLine, {
					hatch: 0,
					fur: 5.5,
					mark: (X, Y, v, t) => t > .9 || t * 9 % 1 > .74 ? 1 : v
				}), g.tailCoat || g.coat);
			},
			paint: (k) => {
				if (k.tick % 9 > 4) return;
				const c = k.hex("#fff6dc");
				loop$1(4, (i) => {
					const [x, y] = k.b(-44 - i % 2 * 7 - k.tick % 9 * 2, -14 - i * 9);
					loop$1(9 + i % 3 * 4, (q) => k.put(k.zx(x) - q, k.zy(y), c));
				});
			}
		}
	},
	{
		id: "chem",
		mutation: "stinger",
		part: "tail",
		animals: ["skunk"],
		name: "Chemical Weapon",
		look: {
			tail: (k) => sting(k, {
				ramp: k.g.tailCoat || k.g.coat,
				fat: 1.75,
				fur: 3.2,
				mark: (X, Y, v, t, n) => n < -.05 && n > -.75 ? 5 : Math.min(v, 2)
			}),
			paint: (k) => {
				const { tip } = k.memo;
				if (!tip) return;
				const X = k.zx(tip[0]), Y = k.zy(tip[1]), C = [
					"#c4f76c",
					"#74d84e",
					"#33a04c"
				].map(k.hex);
				loop$1(5, (i) => {
					const t = (k.tick * .022 + i / 5) % 1, r = 1.5 + t * 6, cx = X + 3 + Math.sin(t * 7 + i * 2) * 6 + t * 10, cy = Y - t * 34;
					for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
						const d = Math.hypot(u, v);
						if (d < r && (Math.round(cx + u) + Math.round(cy + v) * 2) % (t < .45 ? 2 : t < .75 ? 3 : 5) === 0) k.put(cx + u, cy + v, C[d < r * .5 ? 0 : t > .6 ? 2 : 1]);
					}
				});
				const t = k.tick * .05 % 1;
				loop$1(2, (q) => k.put(X, Y + t * t * 26 + q, C[0]));
			}
		}
	},
	{
		id: "brick",
		mutation: "club",
		part: "tail",
		animals: ["wombat"],
		name: "Brick Shithouse",
		look: {
			tail: (k) => {
				const { out, tube, poly, blank, p, g, B } = k, [x, y] = tailRoot(k), w = p.tail, e = [x - 19 + w * 8, y + 4 - w * 34];
				k.tailLine = [
					[
						x + 4,
						y,
						6
					],
					[
						x - 8,
						y + 5 - w * 9,
						5
					],
					[...e, 4.4]
				];
				out.stamp(tube(k.tailLine, {
					hatch: 0,
					fur: 1.6
				}), g.tailCoat || g.coat);
				const turn = w * .7, c = Math.cos(turn), s = Math.sin(turn), at = (u, v) => [e[0] - 2 + u * c - v * s, Math.min(295, e[1] + u * s + v * c)];
				const cube = (u, v, a) => {
					const f = (P) => P.map(([i, j]) => at(u + i * a, v + j * a));
					out.stamp(poly(poly(poly(blank(), f([
						[-.5, -.5],
						[.5, -.5],
						[.5, .5],
						[-.5, .5]
					]), 3), f([
						[-.5, -.5],
						[.5, -.5],
						[.76, -.78],
						[-.24, -.78]
					]), 5), f([
						[.5, -.5],
						[.76, -.78],
						[.76, .22],
						[.5, .5]
					]), 1), "brick");
					for (const [i, j] of [
						[-.25, -.2],
						[.15, .1],
						[-.1, .3],
						[.3, -.3]
					]) out.stamp(poly(blank(), f(disc(i, j, .07, 6)), 2), "brick", { line: false });
				};
				cube(-13, 7, 11.5);
				cube(-.5, 7, 11.5);
				cube(-14, -5, 11.5);
				cube(-1.5, -5, 11.5);
				cube(-8, -17, 11.5);
				k.memo.pile = at(-6, -26);
			},
			paint: (k) => {
				const [x, y] = k.memo.pile || [0, 0], X = k.zx(x), Y = k.zy(y), ink = k.hex("#15121c"), wing = k.hex("#e8f0ff");
				loop$1(3, (i) => {
					const a = k.tick * (.21 + i * .05) + i * 2.1, u = X + Math.cos(a) * (9 + i * 4), v = Y + Math.sin(a * 1.7) * 6 + i * 4;
					k.put(u, v, ink);
					k.put(u + 1, v, ink);
					k.put(u + k.tick % 2, v - 1, wing);
				});
			}
		}
	},
	{
		id: "vac",
		mutation: "hound",
		part: "head",
		animals: ["elephant"],
		name: "Shop Vac",
		look: {
			ear: void 0,
			data: (D) => ({
				...D,
				trunk: [
					[
						13,
						8,
						7.8
					],
					[
						22,
						16,
						7.4
					],
					[
						27,
						31,
						7
					],
					[
						25,
						47,
						6.6
					],
					[
						30,
						61,
						6.4
					]
				]
			}),
			head: ({ out, poly, blank, h, D, p, g, memo }) => {
				const u = Math.min(1, p.jaw * 1.6), [x, y] = D.trunk.at(-1), e = h([x + 25.6 * u, y - 51.2 * u]), low = Math.min(e[1], 283);
				memo.vac = u > .2 ? null : [e[0], low + 11];
				const c = Math.cos(1.5 * u), s = -Math.sin(1.5 * u), f = (P) => P.map(([a, b]) => [e[0] + a * c - b * s, low + a * s + b * c]);
				out.stamp(poly(poly(poly(blank(), f([
					[-6, -3],
					[6, -3],
					[8, 2],
					[17, 8],
					[17, 12],
					[-14, 12],
					[-14, 8],
					[-8, 2]
				]), 2), f([
					[-6, -3],
					[6, -3],
					[8, 2],
					[16, 7],
					[-13, 7],
					[-8, 2]
				]), 3), f([
					[-13, 10],
					[16, 10],
					[16, 12],
					[-13, 12]
				]), 0), g.headCoat || g.coat);
				out.stamp(poly(blank(), f([
					[-4, -1],
					[1, -1],
					[-1, 4],
					[-8, 6]
				]), 5), g.headCoat || g.coat, { line: false });
			},
			paint: ({ memo, put, zx, zy, hex, tick }) => {
				if (!memo.vac) return;
				const [x, y] = memo.vac, X = zx(x), Y = Math.min(296 + OY - 2, zy(y));
				loop$1(22, (i) => {
					const t = (tick * .05 + chance$2(i)) % 1, side = i % 4 ? 1 : -1, far = 62 * (1 - t) ** 1.5, u = X + side * (20 + far) * (1 - t * .3), v = Y - Math.abs(Math.sin(t * 6 + i)) * 9 * (1 - t) - i % 3, c = hex([
						"#fff3c0",
						"#e8b8f0",
						"#b8f0c0",
						"#8a6a48"
					][i % 4]);
					loop$1(2 + i % 3 + Math.round(t * 5), (q) => put(u + side * q, v, c));
				});
			}
		}
	},
	{
		id: "bed",
		mutation: "trigger",
		part: "body",
		animals: ["muskox"],
		name: "Bed Head",
		look: {
			genes: (g) => ({
				...g,
				drape: void 0
			}),
			behind: (k) => puff(k, [[
				.95,
				25,
				120,
				0
			], [
				.9,
				21,
				110,
				1
			]]),
			over: (k) => puff(k, [
				[
					.7,
					17,
					96,
					1
				],
				[
					.45,
					15,
					70,
					2
				],
				[
					.2,
					13,
					44,
					3
				]
			]),
			limb: void 0,
			nape: (k) => {
				const { h, out, poly, blank, g, tick } = k;
				for (const [r, long, n, tone] of [[
					13,
					19,
					60,
					1
				], [
					9,
					15,
					40,
					2
				]]) {
					const T = blank();
					loop$1(n, (i) => {
						const q = i * 7 % n, a = 1.5 + q / n * 3.5, c = Math.cos(a), s = Math.sin(a), len = r + long * (.75 + chance$2(q) * .5) + wave(tick, 1.6, q) * .8, P = [
							[-4 + c * r - s * 1.5, -2 + s * r + c * 1.5],
							[-4 + c * len, -2 + s * len],
							[-4 + c * r + s * 1.5, -2 + s * r - c * 1.5]
						].map(h).map(([x, y]) => [x, Math.min(y, 292)]);
						poly(T, P, tone + (q % 3 === 0 ? 1 : 0));
					});
					out.stamp(T, g.coat, { line: false });
				}
			},
			paint: (k) => {
				const C = [
					"#ffe04a",
					"#ffffff",
					"#f0b014"
				].map(k.hex), { b, B } = k;
				loop$1(7, (i) => {
					const t = k.tick + i * 5;
					if (t % 8 > 2) return;
					const a = chance$2(Math.floor(t / 8) + i * 3) * Math.PI * 1.7 + Math.PI * .95, [x, y] = b(B.mid[0] + Math.cos(a) * 58, B.mid[1] + Math.sin(a) * 41);
					let X = k.zx(x), Y = k.zy(y);
					loop$1(4, (q) => loop$1(3, (w) => {
						X += q % 2 ? 1 : -.4;
						Y += q % 2 ? -.4 : 1.2;
						k.put(X, Y, C[t % 3]);
						k.put(X + 1, Y, C[(t + 1) % 3]);
					}));
				});
			}
		}
	},
	{
		id: "teddy",
		mutation: "ragdoll",
		part: "head",
		animals: ["bear"],
		name: "Teddy",
		look: {
			data: (D) => ({
				...D,
				wrinkles: void 0,
				tucked: 1,
				nose: void 0,
				nose: [
					[21, -8],
					[29, -7],
					[29, -2],
					[25, 1],
					[21, -3]
				]
			}),
			genes: (g) => ({
				...g,
				coat: "plush",
				headCoat: "plush",
				face: void 0,
				neck: g.neck && "plush",
				pawCoat: "plush",
				legCoat: void 0
			}),
			over: (k) => {
				const l = k.limbs.find((l) => !l.front && !l.far);
				button(k, l.top[0] + 1, l.top[1] + 5, 5.4);
			},
			nape: (k) => {
				const l = k.limbs.find((l) => l.front && !l.far), { h, out, tube } = k;
				for (const [dx, dy, r] of [
					[
						-6,
						-9,
						3.4
					],
					[
						-2,
						-12,
						3.8
					],
					[
						3,
						-10,
						3.2
					]
				]) out.stamp(tube([[
					l.top[0] + dx,
					l.top[1] + dy,
					r
				], [
					l.top[0] + dx + 1,
					l.top[1] + dy,
					r
				]], {
					hatch: 0,
					fur: 1
				}), "cream");
				button(k, l.top[0] + 1, l.top[1] + 3, 5.4);
				stitches(k, h([-13, -11]), h([-11, 10]), 6, 2.6);
			},
			head: (k) => {
				const { h, D } = k, [x, y] = h([D.eye[0] - .5, D.eye[1] + .5]);
				button(k, x, y, 4.6, "wet");
				stitches(k, h([25, 1]), h([25, 6]), 2, 1.4);
				stitches(k, h([24, 5]), h([13, 6.5]), 4, 1.8);
				k.memo.sewn = [x, y];
			},
			paint: ({ memo: { sewn: [x, y] }, put, zx, zy, hex }) => {
				const X = Math.round(zx(x)), Y = Math.round(zy(y)), ink = hex("#2a2433"), mid = hex("#0a0810"), lit = hex("#8a8298"), thread = hex("#ff9a98"), R = 6;
				for (let v = -6; v <= R; v++) for (let u = -6; u <= R; u++) {
					const d = Math.hypot(u, v);
					if (d <= R) put(X + u, Y + v, d > 5 ? mid : d > 3.8 && u + v < -2 ? lit : ink);
				}
				loop$1(5, (i) => {
					put(X - 2 + i, Y - 2 + i, thread);
					put(X - 2 + i, Y + 2 - i, thread);
				});
			}
		}
	}
];
function puff({ out, poly, blank, b, B, g, tick }, rows) {
	const at = (a) => {
		const c = Math.cos(a), s = Math.sin(a), [hx, hy, hr] = B.hip, [cx, cy, cr] = B.chest, u = (c + 1) / 2;
		return [
			hx + (cx - hx) * u,
			hy + (cy - hy) * u,
			hr + (cr - hr) * u,
			c,
			s
		];
	};
	for (const [deep, long, n, tone] of rows) {
		const T = blank();
		loop$1(n, (i) => {
			const q = i * 7 % n, a = q / n * Math.PI * 2 + deep * 3, [x, y, r, c, s] = at(a), e = r * deep, len = long * (.75 + chance$2(q + n) * .5) * (s > .5 ? .8 : 1) + wave(tick, 1.6, q) * .8, w = 1.5, P = [
				[x + c * e - s * w, y + s * e + c * w],
				[x + c * (e + len), y + s * (e + len)],
				[x + c * e + s * w, y + s * e - c * w]
			].map(([X, Y]) => {
				const v = b(X, Y);
				return [v[0], Math.min(v[1], 292)];
			});
			poly(T, P, Math.min(5, tone + (q % 3 === 0 ? 1 : 0)));
		});
		out.stamp(T, g.coat, { line: false });
	}
}
// ../prototype5/unique.js
const WHERE = {
	head: (g) => g.head,
	body: (g) => g.body,
	legs: (g) => g.legs || g.body,
	tail: (g) => (g.tailGene || g).body
};
const lit = (tick, i) => (tick >> 3) % 2 === i;
const UNIQUE = [
	{
		id: "rack",
		mutation: "third",
		part: "head",
		animals: ["moose", "irishelk"],
		name: "Eye Rack",
		look: { head: (k) => {
			const { D } = k, tip = (side, i) => D.tips?.[side][i] ?? D.palm[side][i][1][1];
			[
				[
					"far",
					2,
					.5,
					4
				],
				[
					"far",
					4,
					.42,
					-3
				],
				[
					"near",
					1,
					.5,
					-3
				],
				[
					"near",
					3,
					.42,
					3
				]
			].forEach(([side, i, up, lean], n) => {
				const [x, y] = tip(side, i);
				eyeStalk(k, [x, y + 4], .82, {
					lag: n * 1.7,
					up,
					lean,
					size: 1.05
				});
			});
		} }
	},
	{
		id: "dutch",
		mutation: "whip",
		part: "tail",
		animals: ["spidermonkey"],
		name: "Double Dutch",
		look: { tail: (k) => {
			lash(k, {
				lag: 2.6,
				lift: 26,
				pull: .8,
				far: 1,
				back: 13
			});
			lash(k);
		} }
	},
	{
		id: "dish",
		mutation: "echo",
		part: "head",
		animals: ["hare"],
		name: "Satellite Dish",
		look: { ear: ({ out, poly, blank, h, D, g, tick }, ox, far) => {
			const [x, y] = earRoot(D), turn = (far ? .34 : -.1) + (tick % 40 < 4 ? .1 : 0) + wave(tick, .13, far ? 1 : 0) * .025, c = Math.cos(turn), n = Math.sin(turn), coat = g.headCoat || g.coat, at = (P) => P.map(([u, v]) => h([x + ox + u * c - v * n, y + 2 + u * n + v * c]));
			const T = poly(blank(), at([
				[5, 2],
				[11, -14],
				[15, -36],
				[12, -60],
				[4, -78],
				[-2, -84],
				[-10, -74],
				[-18, -54],
				[-19, -32],
				[-14, -12],
				[-6, 2]
			]), 3);
			poly(T, at([
				[12, -60],
				[4, -78],
				[-2, -84],
				[-10, -74],
				[-14.5, -63],
				[-2, -66]
			]), 0);
			out.stamp(T, coat, { far });
			const I = poly(blank(), at([
				[3, -3],
				[8, -16],
				[11, -36],
				[8, -56],
				[0, -66],
				[-9, -58],
				[-14, -44],
				[-14, -30],
				[-10, -12],
				[-4, -1]
			]), 2);
			poly(I, at([
				[3, -3],
				[8, -16],
				[11, -36],
				[8, -56],
				[2, -62],
				[1, -24]
			]), 3);
			out.stamp(I, "pink", {
				far,
				line: false
			});
			loop$1(8, (i) => out.stamp(poly(blank(), at([
				[-11 + Math.abs(i - 4) * .7, -10 - i * 6],
				[8 - Math.abs(i - 4) * .7, -13 - i * 6],
				[8 - Math.abs(i - 4) * .7, -11.4 - i * 6],
				[-11 + Math.abs(i - 4) * .7, -8.4 - i * 6]
			]), 1), "pink", {
				far,
				line: false
			}));
		} }
	},
	{
		id: "metal",
		mutation: "plates",
		part: "body",
		animals: ["armadillo"],
		name: "Full Metal Armadillo",
		look: {
			hide: (k) => {
				const { B, b, spline } = k;
				hide(k, spline([
					B.hip,
					B.mid,
					B.chest
				].map(([x, y, r], i) => [...b(x + (i - 1) * 3, y - 2), r + B.shell])), {
					R: B.mid[2] + B.shell,
					s: 6.4,
					reach: 1,
					fade: () => 1
				});
			},
			limb: (k, { top, bend, low, foot, far, front }) => {
				const leg = k.B.leg, R = (front ? 8.5 : 11) * leg ** .5;
				hide(k, k.spline([
					[...top, R],
					[...bend, (front ? 5 : 6.6) * leg],
					[...low, 4 * leg],
					[
						foot[0] + 1,
						foot[1] - 4,
						5
					]
				], 14), {
					R,
					s: 4.4,
					dark: far ? 1 : 0,
					fade: () => 1,
					allow: (X, Y, i) => k.out.ramps[k.out.r[i]] !== "bone"
				});
			},
			nape: (k) => {
				const { h, D, B, b } = k;
				hide(k, k.spline([[...b(B.chest[0] + 4, B.chest[1] - 5), D.neck[0] + 2], [...h([-5, 3]), D.neck[1] + 2]], 14), {
					R: D.neck[0],
					s: 4.6,
					reach: 1,
					end: 0,
					fade: () => 1
				});
			},
			head: (k) => {
				const { h, D, out, g } = k, own = [
					"headCoat",
					"face",
					"coat"
				].map((n) => g[n]).filter(Boolean).map((n) => out.ramp(n)), box = D.shape, back = Math.min(...box.map((v) => v[0])), front = Math.max(...box.map((v) => v[0])), mid = (x) => {
					const near = box.filter((v) => Math.abs(v[0] - x) < 6).map((v) => v[1]);
					return [(Math.max(...near) + Math.min(...near)) / 2, (Math.max(...near) - Math.min(...near)) / 2];
				};
				hide(k, k.spline([
					0,
					.35,
					.7,
					1
				].map((u) => {
					const x = back + 6 + (front - back - 8) * u, [y, r] = mid(x);
					return [...h([x, y]), Math.max(4, r + 1.5)];
				}), 14), {
					R: 10,
					s: 4.6,
					reach: 1.25,
					fade: () => 1,
					allow: (X, Y, i) => out.t[i] > 0 && own.includes(out.r[i])
				});
			}
		}
	},
	{
		id: "beams",
		mutation: "glow",
		part: "body",
		animals: ["camel"],
		name: "High Beams",
		look: {
			nape: void 0,
			over: (k) => {
				const { out, tube, b, B, tick } = k;
				B.humps.forEach(([dx, dy, r], i) => {
					const [x, y] = b(B.mid[0] + dx, B.mid[1] + dy), on = lit(tick, i) ? 1 : 0;
					for (const [wide, add, line] of [[
						1,
						on - 1,
						false
					], [
						.72,
						on,
						false
					]]) out.stamp(tube([
						[
							x + 1,
							y + 9,
							r * 1.12 * wide
						],
						[
							x,
							y + 3,
							r * .98 * wide
						],
						[
							x - 1,
							y - 4,
							r * .8 * wide
						]
					], {
						hatch: 0,
						add
					}), "lamp", { line });
				});
			},
			paint: (k) => {
				const { b, B, put, zx, zy, hex, tick, out } = k, pale = hex("#b4fff0"), blue = hex("#5fe0e0");
				B.humps.forEach(([dx, dy, r], i) => {
					if (!lit(tick, i)) return;
					const [x, y] = b(B.mid[0] + dx, B.mid[1] + dy), X = Math.round(zx(x - 1)), Y = Math.round(zy(y - 1)), n = 11 + tick % 2;
					loop$1(n, (q) => {
						const a = Math.PI * (1.04 + .92 * q / (n - 1)), long = q % 2 ? 9 : 15;
						for (let d = r + 4; d < r + 4 + long; d++) {
							const px = Math.round(X + Math.cos(a) * d), py = Math.round(Y + Math.sin(a) * d);
							if (px >= 0 && px < 400 && py >= 0 && out.t[py * 400 + px] < 0) {
								put(px, py, d < r + 9 ? pale : blue);
								if (d < r + 9) put(px + 1, py, pale);
							}
						}
					});
				});
			}
		}
	},
	{
		id: "bolt",
		mutation: "shock",
		part: "head",
		animals: ["bull"],
		name: "Bull Lightning",
		look: { after: (k) => {
			const { h, D, put, zx, zy, hex, tick } = k, tips = (D.tips ? [D.tips.near[0], D.tips.far[0]] : [D.horns[0].tubes[0].at(-1), D.horns[0].farTubes[0].at(-1)]).map(([x, y]) => h([x, y])).map(([x, y]) => [zx(x), zy(y)]), C = [
				"#f0b014",
				"#ffdc3c",
				"#ffffff"
			].map(hex), [a, e] = tips;
			loop$1(2, (n) => {
				if (n && tick % 5 > 2) return;
				let old = a[1];
				const steps = Math.round(e[0] - a[0]);
				for (let i = 0; i <= steps; i++) {
					const t = i / steps, goal = a[1] + (e[1] - a[1]) * t - Math.sin(t * Math.PI) * (n ? 4 : 13) + (chance$2(Math.floor(i / 5) + (tick >> 1) * 31 + n * 7) - .5) * 17 * Math.min(1, t * 6, (1 - t) * 6), y = Math.max(2, old + clamp(goal - old, -3, 3));
					for (let q = Math.min(old, y); q <= Math.max(old, y); q++) {
						put(a[0] + i, q - 1, C[0]);
						put(a[0] + i, q + 1, C[0]);
						put(a[0] + i, q, C[n ? 1 : 2]);
					}
					old = y;
				}
			});
			for (const [x, y] of tips) loop$1(6, (i) => {
				const u = i * 1.05 + tick * .4;
				loop$1(4, (q) => put(x + Math.cos(u) * (q + 1) * 1.5, y + Math.sin(u) * (q + 1) * 1.5, C[q < 2 ? 2 : 1]));
			});
		} }
	},
	{
		id: "neck",
		mutation: "skin",
		part: "head",
		animals: ["giraffe"],
		name: "Turtleneck",
		look: { nape: (k) => {
			const { out, tube, h, b, B, D, tick, g } = k, N = b(B.chest[0] + 4, B.chest[1] - 5), E = h([-5, 3]), m = Math.hypot(E[0] - N[0], E[1] - N[1]), ax = (E[0] - N[0]) / m, qx = -((E[1] - N[1]) / m), qy = ax, n = 7, coat = out.ramp(g.neck || g.coat);
			loop$1(n, (i) => {
				const u = .95 - i * .13, r = D.neck[0] + (D.neck[1] - D.neck[0]) * u + 1.5, [x, y] = [N[0] + (E[0] - N[0]) * u, N[1] + (E[1] - N[1]) * u], sag = 6 + i % 2 * 4 + wave(tick, .3, i * .9) * .7, old = [out.t.slice(), out.r.slice()], fold = tube([
					[
						x - qx * r * .9,
						y - qy * r * .9,
						3.2
					],
					[
						x,
						y + 3,
						4.8
					],
					[
						x + qx * (r + sag * .45),
						y + qy * r + sag,
						5.6
					]
				], { hatch: 0 });
				out.stamp(fold, g.neck || g.coat);
				for (let q = 0; q < 400 * Math.min(312, 296 + OY); q++) if (fold[q] >= 0 && old[0][q] >= 0 && old[1][q] === coat && out.t[q] > 1) out.t[q] = clamp(old[0][q] + (fold[q] > 3 ? 1 : fold[q] < 2 ? -1 : 0), 1, 5);
			});
		} }
	},
	{
		id: "kiss",
		mutation: "venom",
		part: "head",
		animals: ["anteater"],
		name: "Kiss of Death",
		look: {
			data: (D) => ({
				...D,
				tongue: void 0
			}),
			head: (k) => {
				const { out, tube, h, p, tick } = k, out1 = 1 + clamp(p.jaw * 1.4, 0, .7), w = (i) => wave(tick, .25, -i * .9) * i * .9, P = [
					[
						36,
						12.5,
						2.2
					],
					[
						45,
						17 + w(.6),
						2.2
					],
					[
						38 + 15 * out1,
						21 + w(1.4),
						2.1
					],
					[
						38 + 23 * out1,
						17 + w(2.2),
						2
					],
					[
						38 + 27 * out1,
						9 + w(3),
						2.3
					],
					[
						38 + 23 * out1,
						5 + w(3.2),
						1.4
					]
				].map(([x, y, r]) => [...h([x, y]), r]);
				out.stamp(tube(P, {
					hatch: 0,
					add: 1
				}), "toxin");
				k.memo.drops = [
					P[1],
					P[2],
					P[3]
				];
			},
			paint: ({ memo, put, zx, zy, hex, tick }) => (memo.drops || []).forEach(([x, y], i) => {
				const t = (tick * .045 + i * .37) % 1, X = zx(x), Y = zy(y) + 2 + t * t * 40, c = hex(i % 2 ? "#74d84e" : "#c4f76c");
				if (Y > 296 + OY - 1) return;
				put(X, Y, c);
				put(X, Y + 1, c);
				put(X + 1, Y + 1, c);
			})
		}
	}
];
const unique = (g, id) => [...UNIQUE, ...UNIQUE_B].find((u) => u.mutation === id && u.animals.includes(WHERE[u.part](g)));
// ../prototype5/mutations.js
Object.assign(RAMP, {
	toxin: [
		"#0f2e24",
		"#1c6440",
		"#33a04c",
		"#74d84e",
		"#c4f76c",
		"#f6ffc8"
	],
	gore: [
		"#2c0610",
		"#6a0f1e",
		"#a81a26",
		"#dc3a34",
		"#ff7a5c",
		"#ffd0b0"
	],
	frill: [
		"#26081c",
		"#5a0f30",
		"#9c1c3c",
		"#d8403c",
		"#ff8a48",
		"#ffdc84"
	],
	scute: [
		"#1d1426",
		"#3d2440",
		"#6a3a55",
		"#985a66",
		"#c98a7c",
		"#efc6a4"
	],
	lamp: [
		"#10284a",
		"#1b5c8c",
		"#2aa3c4",
		"#5fe0e0",
		"#b4fff0",
		"#ffffff"
	],
	volt: [
		"#4a2c08",
		"#a86c0c",
		"#f0b014",
		"#ffdc3c",
		"#fff48c",
		"#ffffff"
	],
	sinew: [
		"#3c1018",
		"#84303a",
		"#c85a5c",
		"#f0948a",
		"#ffc8b4",
		"#fff2e6"
	],
	rush: [
		"#360824",
		"#780f46",
		"#c8226c",
		"#f65490",
		"#ff9cba",
		"#ffe4ec"
	],
	club: [
		"#2a2430",
		"#5d5158",
		"#94867c",
		"#c4b69c",
		"#e6dabd",
		"#fff8e0"
	],
	stone: [
		"#1c1824",
		"#453d48",
		"#756a6c",
		"#a3968c",
		"#cfc2ac",
		"#f4ead0"
	],
	keratin: [
		"#2a1c1e",
		"#5e4840",
		"#9c8468",
		"#d0bc94",
		"#f0e4c4",
		"#fffbec"
	],
	pink: [
		"#4a1c2c",
		"#8a3c50",
		"#c46a78",
		"#e89c9c",
		"#f8c8bc",
		"#fff0e4"
	],
	wet: [
		"#07060c",
		"#15121c",
		"#2a2433",
		"#4a4256",
		"#8a8298",
		"#ffffff"
	],
	calico: [
		"#3a1810",
		"#7a3416",
		"#c0601c",
		"#e88c34",
		"#f8bc68",
		"#ffe6b4"
	],
	cream: [
		"#4c3c3c",
		"#8c7468",
		"#c8b098",
		"#e8d8bc",
		"#f8f0dc",
		"#ffffff"
	],
	slate: [
		"#14141e",
		"#262838",
		"#3e4256",
		"#5c6278",
		"#848c9e",
		"#b8bec8"
	]
});
const tint = (coat, ramp, t) => {
	const name = `${coat}~${ramp}${t}`, hex = (c) => [
		1,
		3,
		5
	].map((i) => parseInt(c.slice(i, i + 2), 16));
	RAMP[name] ||= RAMP[coat].map((c, i) => {
		const [a, b] = [hex(c), hex(RAMP[ramp][i])];
		return "#" + a.map((v, k) => Math.round(v * (1 - t) + b[k] * t).toString(16).padStart(2, "0")).join("");
	});
	return name;
};
const worn = (g, ...ids) => ids.some((id) => g.look.has.includes(id));
const loop$1 = (n, f) => {
	for (let i = 0; i < n; i++) f(i);
};
const chance$2 = (i) => {
	const v = Math.sin(i * 127.1) * 43758.5;
	return v - Math.floor(v);
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wave = (tick, speed, i = 0) => Math.sin(tick * speed + i);
const flank = ({ back }, t, v) => {
	const [x, y, r] = back(t);
	return [
		x,
		y + r + v * r,
		r
	];
};
const ridge = (k, t) => {
	const { out, zx, zy } = k, [x, y, r] = k.back(t), X = Math.round(zx(x)), size = zy(1) - zy(0), stop = zy(y) - 26 * size;
	let Y = Math.round(zy(y + r));
	while (Y > stop && Y > 1 && out.t[(Y - 1) * 400 + X] >= 0) Y--;
	return [
		x,
		296 + (Y - 296 - OY) / size,
		r
	];
};
const SUN = [
	-.447,
	-.745,
	.496
];
const MIX = [
	0,
	8,
	2,
	10,
	12,
	4,
	14,
	6,
	3,
	11,
	1,
	9,
	15,
	7,
	13,
	5
];
const H3 = Math.sqrt(3);
const cellOf = (x, y, s) => {
	const q = x * 2 / 3 / s, r = (-x / 3 + H3 / 3 * y) / s;
	let a = Math.round(q), c = Math.round(r);
	const e = Math.round(-q - r), da = Math.abs(a - q), dc = Math.abs(c - r), de = Math.abs(e + q + r);
	if (da > dc && da > de) a = -c - e;
	else if (dc > de) c = -a - e;
	return [s * 1.5 * a, s * H3 * (c + a / 2)];
};
const hide = (k, S, { s, R, fade, allow, reach = 1.08, start = 1, end = 1, dark = 0 }) => {
	const { out, g, zx, zy, p } = k, size = zy(1) - zy(0), ramp = out.ramp(tint(g.coat, "stone", .42)), thin = R * 2.3 / s, sun = [
		p.flip ? -SUN[0] : SUN[0],
		SUN[1],
		SUN[2]
	], U = [0], n = S.length - 1;
	for (let i = 1; i <= n; i++) U.push(U[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]) * R / Math.max(thin, (S[i][2] + S[i - 1][2]) / 2));
	const box = (q) => [Math.min(...S.map((v) => v[q] - v[2] * reach)), Math.max(...S.map((v) => v[q] + v[2] * reach))], [x0, x1] = box(0), [y0, y1] = box(1), tall = allow ? 26 : 0;
	for (let Y = Math.max(0, Math.round(zy(y0 - tall))); Y <= Math.min(311, 296 + OY - 1, zy(y1)); Y++) for (let X = Math.max(0, Math.round(zx(x0))); X <= Math.min(399, zx(x1)); X++) {
		const i = Y * 400 + X;
		if (out.t[i] < 0 || allow && !allow(X, Y, i)) continue;
		const px = 172 + (X + .5 - 172 - OX) / size, py = 296 + (Y + .5 - 296 - OY) / size;
		let q = 0, best = 1e9;
		for (let c = 0; c <= n; c++) {
			const d = (px - S[c][0]) ** 2 + (py - S[c][1]) ** 2;
			if (d < best) {
				best = d;
				q = c;
			}
		}
		const A = S[Math.max(0, q - 1)], E = S[Math.min(n, q + 1)], m = Math.hypot(E[0] - A[0], E[1] - A[1]) || 1, ax = (E[0] - A[0]) / m, ay = (E[1] - A[1]) / m, side = ax < -.2 ? -1 : 1, qx = -ay * side, qy = ax * side;
		const ox = px - S[q][0], oy = py - S[q][1], slip = ox * ax + oy * ay, over = q === 0 && slip < 0 || q === n && slip > 0 ? slip : 0, r = S[q][2];
		if (Math.abs(over) > r * (over < 0 ? start : end)) continue;
		const near = Math.sqrt(Math.max(.12, 1 - (over / r) ** 2)), v = (ox * qx + oy * qy) / (r * near);
		if (v > reach || !tall && v < -reach) continue;
		const phi = Math.asin(clamp(v, -1, 1)) + (Math.abs(v) > 1 ? v - Math.sign(v) : 0), u = U[q] + (over ? Math.asin(clamp(over / r, -1, 1)) : slip / Math.max(thin, r)) * R, w = phi * R, [cu, cw] = cellOf(u, w, s), du = (u - cu) / s, dw = (w - cw) / s;
		const power = (fade(u / U[n], v, px) + fade(cu / U[n], Math.sin(clamp(cw / R, -1.57, 1.57)), px)) / 2 + (chance$2(Math.round(cu * 3 + cw * 7)) - .5) * .2;
		if (power <= .06) continue;
		const edge = Math.max(Math.abs(dw), Math.abs(du) * H3 / 2 + Math.abs(dw) / 2) / (H3 / 2), B = .35 + edge * edge * 1.05, turn = clamp(phi, -1.35, 1.35), sn = Math.sin(turn), cs = Math.cos(turn), c = dw * B, a = du * B;
		const N = [
			qx * (sn + c * cs) + ax * a,
			qy * (sn + c * cs) + ay * a,
			cs - c * sn
		], l = (N[0] * sun[0] + N[1] * sun[1] + N[2] * sun[2]) / Math.hypot(...N), groove = edge > .86;
		const face = l > .93 ? 5 : l > .68 ? 4 : l > .3 ? 3 : l > -.1 ? 2 : 1, mix = MIX[Y % 4 * 4 + X % 4] / 16;
		if (power > .4 + mix * .4) {
			out.t[i] = Math.max(dark ? 0 : 1, (groove ? l > .5 ? 2 : 1 : face) - dark);
			out.r[i] = ramp;
		} else if (power > .06 + mix * .3) {
			if (groove || l < .1) out.t[i] = Math.max(1, out.t[i] - 1);
			else if (l > .86) out.t[i] = Math.min(5, out.t[i] + 1);
		}
	}
};
const lampRow = (k) => {
	const { b, back, D } = k, face = b(...D.at)[0] + Math.min(...D.shape.map((v) => v[0])) - 5;
	if (worn(k.g, "adrenal")) return {
		n: 6,
		at: (i) => .29 + i * .078
	};
	let end = 1;
	while (end > .7 && back(end)[0] > face) end -= .02;
	const long = back(end)[0] - back(.2)[0], n = clamp(Math.round(long / (5.6 * clamp(k.B.mid[2] / 13, .8, 1.35))), 6, 10);
	return {
		n,
		at: (i) => .2 + (end - .2) * i / (n - 1)
	};
};
const lampSpot = (k, t, i) => flank(k, t, i % 2 ? -.56 : -.24);
const thorn = ({ out, tube, g }, x, y, n, lean, w) => out.stamp(tube([
	[
		x,
		y + 1,
		w
	],
	[
		x - lean * .3,
		y - n * .5,
		w * .62
	],
	[
		x - lean,
		y - n,
		.1
	]
], {
	hatch: 0,
	mark: (X, Y, v, t) => t < .18 ? 1 : t < .4 ? Math.min(v, 2) : Math.min(5, v + (t > .7 ? 2 : 1))
}), tint(g.coat, "keratin", .7));
const edged = (out, T, how) => {
	out.rim = true;
	out.stamp(T, "bone", how);
	out.rim = false;
};
const thread = ({ out, spline, blank, zx, zy }, P, ramp, tone, n) => {
	const T = blank();
	spline(P.map(([x, y]) => [
		x,
		y,
		1
	]), n).forEach(([x, y]) => {
		const i = (zy(y) | 0) * 400 + (zx(x) | 0);
		if (out.t[i] >= 0) T[i] = tone;
	});
	out.stamp(T, ramp, { line: false });
};
const bodyMap = ({ B, p, spline, zx, zy }) => {
	const S = spline([
		B.hip,
		B.mid,
		B.chest
	]), size = zy(1) - zy(0), c = Math.cos(p.tilt), s = Math.sin(p.tilt);
	return (i) => {
		const dx = (i % 400 + .5 - 172 - OX) / size - p.dx, dy = ((i / 400 | 0) + .5 - 296 - OY) / size + 44 - p.dy, x = dx * c + dy * s, y = dy * c - dx * s - 44;
		let k = 0;
		while (k < S.length - 1 && S[k + 1][0] < x) k++;
		return {
			x,
			y,
			t: x < S[0][0] ? (x - S[0][0]) / 48 : k / (S.length - 1),
			v: (y - S[k][1]) / S[k][2]
		};
	};
};
const up = ({ foot, low, bend }, d) => {
	const P = [
		foot,
		low,
		bend
	];
	let left = d;
	for (let i = 0; i < 2; i++) {
		const [a, b] = [P[i], P[i + 1]], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
		if (left <= m || i) return [a[0] + (b[0] - a[0]) * left / m, a[1] + (b[1] - a[1]) * left / m];
		left -= m;
	}
};
const crease = ({ out, spline, zx, zy }, P, by) => {
	const seen = /* @__PURE__ */ new Set();
	spline(P.map(([x, y]) => [
		x,
		y,
		1
	])).forEach(([x, y]) => {
		const i = (zy(y) | 0) * 400 + (zx(x) | 0);
		if (seen.has(i) || out.t[i] < 0) return;
		seen.add(i);
		out.t[i] = clamp(out.t[i] + by, 0, 5);
	});
};
const roll = (tube, x, y, r, h, o) => tube([[
	x - Math.max(0, r - h),
	y,
	h
], [
	x + Math.max(.1, r - h),
	y - .4,
	h
]], {
	hatch: 0,
	...o
});
const shank = (B) => 3.2 * B.leg * (B.shin || 1);
const span$1 = (D) => {
	const y = D.shape.map((v) => v[1]);
	return clamp((Math.max(...y) - Math.min(...y)) / 26, .62, 1.25);
};
const crown = (D) => Math.min(...D.shape.map((v) => v[1]));
const earRoot = (D) => {
	const P = [...D.earShape?.[0] || [[-10, -7], [2, -10]]].sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
	return [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2];
};
const snout = (D) => {
	const far = Math.max(...D.shape.map((v) => v[0])), P = D.shape.filter((v) => v[0] > far - 3);
	return [far - 1, P.reduce((a, v) => a + v[1], 0) / P.length - 2.5];
};
const muzzle = (D) => D.trunk ? D.trunk.at(-1) : D.flat ? snout(D) : D.nose.length ? [D.nose.reduce((a, v) => a + v[0], 0) / D.nose.length, D.nose.reduce((a, v) => a + v[1], 0) / D.nose.length] : D.lip[0];
const tailRoot = ({ b, B }) => b(B.hip[0] - B.hip[2] + 4, B.hip[1] - 4);
const nose = ({ b, D, p }) => b(...D.at)[0] + p.hx + Math.max(...D.shape.map((v) => v[0]));
const towering = ({ b, back, D }) => b(...D.at)[1] + crown(D) < back(1)[1] - 62;
const roof = (k, x) => {
	const { b, back, B, D, p } = k, spiky = worn(k.g, "spines"), gap = B.quills ? spiky ? 62 : 34 : spiky ? 27 * clamp(B.mid[2] / 13, .85, 1.3) : 5, [ax, ay] = b(...D.at), X = ax + p.hx, head = ay + p.hy + crown(D) - 15 * span$1(D), front = nose(k), from = X + Math.min(...D.shape.map((v) => v[0])) - 4, end = back(1);
	if (x > front) return Math.min(296, head + (x - front) * 6);
	if (towering(k)) return Math.min(back(clamp((x - back(0)[0]) / (end[0] - back(0)[0]), 0, 1))[1], end[1] + 6) - gap;
	if (x > from) return head;
	if (x > end[0]) return end[1] - gap + (head - end[1] + gap) * (x - end[0]) / Math.max(1, from - end[0]);
	return back(clamp((x - back(0)[0]) / (end[0] - back(0)[0]), 0, 1))[1] - gap;
};
const MUTANTS = {
	venom: {
		nape: (k) => {
			const { out, tube, h, a3, b, B, D, tick } = k, s = span$1(D), low = Math.max(...D.shape.map((v) => v[1])), pulse = wave(tick, .3) > 0 ? 1 : 0, [jx] = D.jaw.at, [cx, cy, cr] = B.chest;
			const from = h([jx - 8 * s, low - 3]), to = b(cx + cr * .3, cy - cr * .1), at = (u, o) => [from[0] + (to[0] - from[0]) * u + o, from[1] + (to[1] - from[1]) * u + o * .6];
			for (const o of [
				-6,
				0,
				6
			]) thread(k, [
				from,
				at(.4, o * .5),
				at(.75, o)
			], "toxin", 3 + pulse);
			out.stamp(tube([
				a3(h([jx - 9 * s, low - 2.5]), 4.8 * s),
				a3(h([jx - 2 * s, low + 1]), 6.4 * s + pulse * .5),
				a3(h([jx + 5 * s, low - 1.5]), 3.8 * s)
			], {
				hatch: 0,
				add: pulse
			}), "toxin");
		},
		head: ({ out, h, D, tooth, poly, blank }) => {
			const s = Math.max(.8, span$1(D)), x = D.fangs[0][0] - 2, y = D.lipY;
			for (const [dx, n] of [[-6 * s, 7 * s], [0, 10 * s]]) {
				tooth(h, x + dx, y, n, 3.6);
				out.stamp(poly(blank(), [
					[x + dx - 1.4, y + n * .42],
					[x + dx + 1.2, y + n * .42],
					[x + dx - .8, y + n * .95]
				].map(h), 4), "toxin", { line: false });
			}
		},
		paint: ({ h, D, put, zx, zy, hex, tick }) => loop$1(2, (i) => {
			const t = (tick * .045 + i * .5) % 1, s = Math.max(.8, span$1(D)), [x, y] = h([D.fangs[0][0] - 3 - i * 6 * s, D.lipY + (i ? 7 : 10) * s]), Y = zy(y) + t * t * 34, c = hex(i ? "#74d84e" : "#c4f76c");
			if (Y > 296 + OY - 1) return;
			put(zx(x), Y, c);
			put(zx(x), Y + 1, c);
			put(zx(x) + 1, Y + 1, c);
		})
	},
	saw: {
		data: (D) => D.trunk ? D : {
			...D,
			bare: 1
		},
		head: ({ out, h, j, D, p, poly, blank, spline }) => {
			const nick = (to, x, y, n) => out.stamp(poly(blank(), [
				[x - 1, y + n * .55],
				[x + 1, y + n * .55],
				[x - .2, y + n]
			].map(to), 3), "gore", { line: false });
			if (D.trunk && D.tusks) {
				for (const P of D.tusks) {
					const S = spline(P);
					loop$1(6, (i) => {
						const q = S[Math.floor((.3 + i * .12) * (S.length - 1))], n = 5.4 - i * .4;
						edged(out, poly(blank(), [
							[q[0] - 2.2, q[1]],
							[q[0] + 2.2, q[1]],
							[q[0] + 1.4, q[1] + q[2] + n]
						].map(h), 5));
						nick(h, q[0] + 1.2, q[1] + q[2] - 1, n);
					});
				}
				return;
			}
			const S = spline(D.lip.map((v) => [...v, 1])), front = D.lip[0][0] - .5, back = Math.min(...D.lip.map((v) => v[0])), long = Math.min(front - back, 23), n = Math.max(4, Math.round(long / 4.4)), w = long / n, s = clamp(span$1(D), .8, 1.15);
			const lipAt = (x) => S.reduce((a, q) => Math.abs(q[0] - x) < Math.abs(a[0] - x) ? q : a)[1], gum = (x) => Math.max(lipAt(x), D.lipY - 2) - .6;
			const blade = (to, at, len) => {
				const T = blank();
				loop$1(n, (i) => {
					const a = front - i * w, c = a - w;
					poly(T, [
						[a, at(a)],
						[a - w * .5, at(a - w * .5) + len(i)],
						[c, at(c)]
					].map(to), 5);
					poly(T, [
						[a, at(a) - 1],
						[a, at(a) + 1],
						[c, at(c) + 1],
						[c, at(c) - 1]
					].map(to), 4);
				});
				edged(out, T, { line: false });
			};
			if (p.jaw > .12) blade(j, () => 1, (i) => -(5 - i * .25) * s);
			const len = (i) => (6.4 - i * .35) * s;
			blade(h, gum, len);
			nick(h, front - w * .5, gum(front), len(0));
			if (n > 4) nick(h, front - w * 3.5, gum(front - w * 3), len(3));
		},
		paint: ({ h, D, put, zx, zy, hex, tick }) => {
			if (D.trunk) return;
			const t = tick * .04 % 1, [x, y] = h([D.lip[0][0] - 2, D.lipY + 6]), Y = zy(y) + t * t * 30;
			if (Y < 296 + OY - 1) {
				put(zx(x), Y, hex("#dc3a34"));
				put(zx(x), Y + 1, hex("#a81a26"));
			}
		}
	},
	dread: {
		top: 1,
		nape: ({ out, poly, blank, h, B, D, p, g, tick }) => {
			const s = span$1(D), tight = worn(g, "adrenal") && (B.chest[1] > -44 || Math.hypot(D.at[0] - 5 * s - B.chest[0] - 1, D.at[1] - B.chest[1] - 6) < 24 * s), open = clamp(p.jaw * 2.2, 0, 1), R = (22.5 + 11 * open + wave(tick, .2) * .6) * s, n = tight ? 9 : 8, from = 1.75 - .2 * open, to = (tight ? 4.7 : 4.55) + .3 * open, O = [-5 * s, 1], T = blank(), skin = tint(g.neck || g.coat, "frill", open > .5 ? .72 : .5);
			const size = (i) => {
				const u = clamp(i / n, 0, 1);
				return tight ? .5 + .74 * u * u * (3 - 2 * u) : 1;
			};
			const spoke = (i, r) => {
				const a = from + (to - from) * i / n, q = r * size(i), [x, y] = h([O[0] + Math.cos(a) * q, O[1] + Math.sin(a) * q]);
				return [x, Math.min(y, 293)];
			};
			loop$1(n, (i) => {
				poly(T, [
					h(O),
					spoke(i, R),
					spoke(i + .5, R * .88),
					spoke(i + 1, R)
				], i > n * .5 ? 3 : 2);
				poly(T, [
					spoke(i, R),
					spoke(i + .5, R * .88),
					spoke(i + 1, R),
					spoke(i + .5, R * .78)
				], 4);
			});
			out.stamp(T, skin);
			loop$1(n - 1, (i) => thread({
				out,
				blank,
				spline: (v) => {
					const [a, e] = v;
					return Array.from({ length: 40 }, (_, q) => [a[0] + (e[0] - a[0]) * q / 39, a[1] + (e[1] - a[1]) * q / 39]);
				},
				zx: (k) => 172 + OX + (k - 172) * (g.size || 1),
				zy: (k) => 296 + OY + (k - 296) * (g.size || 1)
			}, [h(O), spoke(i + 1, R * .97)], skin, 1));
			if (open > .35) for (const [i, big] of tight ? [[4.1, .85], [6.9, 1.1]] : [[2.5, 1], [5.5, 1]]) for (const [r, tone] of [
				[4.6, 0],
				[3.3, 5],
				[1.6, 0]
			]) {
				const c = spoke(i, R * .74), P = [];
				loop$1(10, (q) => {
					const a = q / 10 * Math.PI * 2;
					P.push([c[0] + Math.cos(a) * r * s * open * big, c[1] + Math.sin(a) * r * s * open * big]);
				});
				out.stamp(poly(blank(), P, tone), "frill", { line: false });
			}
		}
	},
	spines: {
		data: (D) => D.bristles ? {
			...D,
			bristles: D.bristles.map(([x, y, dx, dy, w]) => [
				x,
				y,
				dx * 1.7,
				dy * 1.7,
				w
			])
		} : D,
		pose: (p) => ({ tail: p.tail + .22 * (1 - clamp(p.tail, 0, 1)) }),
		over: (k) => {
			if (k.B.quills) return;
			const { B, b } = k, size = clamp(B.mid[2] / 13, .85, 1.3), [hx, hy, hr] = B.hip;
			[2.3, 1.95].forEach((a, i) => {
				const [x, y] = b(hx + Math.cos(a) * hr * .92, hy - Math.sin(a) * hr * .92);
				thorn(k, x, y, (7 + i * 3) * size, (3 + i) * size, (1.7 + i * .3) * size);
			});
			loop$1(4, (i) => {
				const [x, y, q] = ridge(k, .12 + i * .23);
				thorn(k, x, y + q * .42, (9 + chance$2(i + 4) * 3) * size, 7 * size, 1.9 * size);
			});
			loop$1(7, (i) => {
				const u = i / 6, [x, y] = ridge(k, .02 + u * .92);
				thorn(k, x, y + 2.5, (15 + 9 * Math.sin((.1 + u * .85) * Math.PI) + (i % 2 ? -5 : 1)) * size, (6 + chance$2(i + 2) * 5) * size, 2.7 * size);
			});
		},
		nape: (k) => {
			if (k.B.quills) return;
			const { h, D, B, zx, zy, out } = k, size = clamp(B.mid[2] / 13, .85, 1.3), a = ridge(k, .97), e = h([Math.min(...D.shape.map((v) => v[0])) + 2, crown(D) * .55]), long = Math.hypot(e[0] - a[0], e[1] - a[1]), n = clamp(Math.round(long / 6), 2, 8), scale = zy(1) - zy(0);
			loop$1(n, (i) => {
				const u = (i + .6) / n, x = a[0] + (e[0] - a[0]) * u, X = Math.round(zx(x));
				let Y = Math.round(zy(a[1] + (e[1] - a[1]) * u));
				const from = Y;
				while (Y < from + 14 && out.t[Y * 400 + X] < 0) Y++;
				while (Y > from - 22 && out.t[(Y - 1) * 400 + X] >= 0) Y--;
				thorn(k, x, 296 + (Y - 296 - OY) / scale + 1.5, (12.5 - 8 * u + (i % 2 ? -1.5 : 0)) * size, (6 - 2.5 * u) * size, (2.1 - 1 * u) * size);
			});
		}
	},
	plates: {
		cut: (k) => {
			if (!k.tailLine) return;
			const S = k.spline(k.tailLine, 14), R = Math.max(...S.map((v) => v[2]));
			hide(k, S, {
				R,
				s: clamp(R * .62, 2.7, 4.6),
				reach: 1.3,
				start: 1,
				end: .8,
				fade: () => 1
			});
		},
		hide: (k) => {
			const { out, zx, zy, D, B, b, spline } = k, size = zy(1) - zy(0), S = spline([
				B.hip,
				B.mid,
				B.chest
			].map(([x, y, r]) => [...b(x, y), r]), 14), short = B.shell || B.quills, face = b(D.at[0] + Math.min(...D.shape.map((q) => q[0])), D.at[1])[0], old = out.t.slice(), top = /* @__PURE__ */ new Map();
			const ridgeAt = (X) => {
				if (top.has(X)) return top.get(X);
				const x = 172 + (X - 172 - OX) / size;
				let q = S[0];
				for (const v of S) if (v[0] <= x) q = v;
				let Y = Math.round(zy(q[1]));
				const stop = Y - (q[2] + 26) * size;
				while (Y > stop && Y > 1 && old[(Y - 1) * 400 + X] >= 0) Y--;
				top.set(X, Y);
				return Y;
			};
			hide(k, S, {
				R: B.mid[2],
				s: 6.2 / Math.min(1, size) ** .5,
				reach: 1,
				allow: (X, Y) => Y >= ridgeAt(X),
				fade: (a, v, x) => Math.min(((short ? .22 : .98) - v) / .5, (1.3 - a) / .4, (face - x - 1) / 17)
			});
		},
		limb: (k, { top, bend, low, far, front }) => {
			if (!far && !k.g.skirt && !k.g.drape && !k.g.shag && !k.B.shell && !k.B.quills) {
				const leg = k.B.leg, R = (front ? 8.5 : 11) * leg ** .5;
				hide(k, k.spline([
					[...top, R],
					[...bend, (front ? 5 : 6.6) * leg],
					[...low, 3.3 * leg * (k.B.shin || 1)]
				], 14), {
					R,
					s: 5.2,
					reach: .98,
					end: 0,
					fade: (u) => .95 - u * 1.5
				});
			}
		},
		nape: (k) => {
			const { h, D, B, b, g, out } = k, coats = [g.coat, g.neck].filter(Boolean).map((n) => out.ramp(n)), N = b(B.chest[0] + 4, B.chest[1] - 5), E = h([-5, 3]), [bx, by] = D.bow || [0, 0], M = [N[0] + (E[0] - N[0]) * .55 + bx, N[1] + (E[1] - N[1]) * .5 + by];
			hide(k, k.spline([
				[...N, D.neck[0] + 2.8],
				[...M, (D.neck[0] + D.neck[1]) / 2 + 2.8],
				[...E, D.neck[1] + 2.8]
			], 14), {
				R: D.neck[0],
				s: 5.4,
				reach: 1,
				start: .9,
				end: 0,
				allow: (X, Y, i) => coats.includes(out.r[i]),
				fade: (u) => .95 - u * 1.75
			});
		}
	},
	glow: {
		over: (k) => {
			if (/Mane(>|$)/.test(k.g.mane)) lamps(k);
		},
		nape: (k) => {
			if (!/Mane(>|$)/.test(k.g.mane)) lamps(k);
		},
		paint: (k) => {
			const { n, at } = lampRow(k), c = k.hex("#b4fff0");
			loop$1(n, (i) => {
				if ((i + (k.tick >> 2)) % 6 >= 1) return;
				const [x, y] = lampSpot(k, at(i), i);
				loop$1(5 + k.tick % 2, (q) => {
					if (q < 3) return;
					for (const [a, b] of [
						[q, 0],
						[-q, 0],
						[0, q],
						[0, -q]
					]) k.put(k.zx(x) + a, k.zy(y) + b, c);
				});
			});
		}
	},
	shock: {
		limb: ({ out, tube, B, tick }, joints) => {
			const { far, front } = joints, r = shank(B) + .8, on = (tick >> 1) % 3 === (front ? 0 : 1) ? 1 : 0, high = clamp(r * .42, 1.8, 2.5);
			for (const d of [7.5, 7.5 + high * 1.9]) out.stamp(roll(tube, ...up(joints, d), r, high, { add: on }), "volt", { far });
		},
		paint: ({ limbs, put, zx, zy, hex, tick }) => {
			const near = limbs.filter((l) => !l.far);
			if (near.length < 2) return;
			const [a, b] = near.map((l) => {
				const [x, y] = up(l, 9);
				return [zx(x), zy(y)];
			}), c = [
				hex("#fff48c"),
				hex("#ffffff"),
				hex("#f0b014")
			];
			loop$1(2, (n) => {
				if ((tick + n * 3) % 7 > 3) return;
				let py = a[1] + n * 6;
				const steps = Math.floor(Math.abs(b[0] - a[0])) - 8;
				loop$1(steps, (i) => {
					const t = i / steps, goal = a[1] + (b[1] - a[1]) * t + n * 6 + (chance$2(Math.floor(i / 4) + (tick >> 1) * 17 + n * 5) - .5) * 15;
					const y = Math.min(296 + OY - 3, py + clamp(goal - py, -2, 2)), x = a[0] + 5 + i;
					for (let q = Math.min(py, y); q <= Math.max(py, y); q++) {
						put(x, q, c[n]);
						put(x, q + 1, c[2]);
					}
					py = y;
				});
			});
			limbs.forEach((l, i) => loop$1(3, (q) => {
				const t = tick + i * 5 + q * 3;
				if (t % 6 > 2) return;
				const x = zx(l.foot[0]) + (chance$2(t + q) - .3) * 22, y = zy(l.foot[1]) - 2 - chance$2(t * 3 + q) * 10;
				put(x, y, c[1]);
				put(x + 1, y - 1, c[0]);
			}));
		}
	},
	tendons: { limb: ({ out, tube, B }, joints) => {
		const { far } = joints, r = shank(B), k = clamp(r / 3.2, .85, 1.35);
		loop$1(5, (i) => {
			const [x, y] = up(joints, 7 + i * 2.7 * k), w = 1.5 * k, X = x - r * .8 - .6 - Math.sin(i / 4 * Math.PI) * 1.3;
			out.stamp(tube([[
				X - w,
				y + .8,
				1.5 * k
			], [
				X + w,
				y - .8,
				1.5 * k
			]], {
				hatch: 0,
				add: 1
			}), "sinew", { far });
		});
	} },
	adrenal: {
		over: (k) => {
			const { b, B, limbs } = k, lit = beat(k) > 1.05 ? 1 : 0;
			for (const l of limbs.filter((l) => !l.far)) for (const [dx, stop] of [
				[-4.6, .2],
				[-2.2, 1],
				[1.8, 1],
				[4.4, .1]
			]) {
				const low = [l.bend[0] + (l.low[0] - l.bend[0]) * stop + dx * .5, l.bend[1] + (l.low[1] - l.bend[1]) * stop];
				thread(k, [
					[l.top[0] + dx, l.top[1] - 4],
					[(l.top[0] + l.bend[0]) / 2 + dx * 1.3, (l.top[1] + l.bend[1]) / 2],
					[l.bend[0] + dx * .8, l.bend[1]],
					low,
					...stop === 1 ? [[l.foot[0] + dx * .55, l.foot[1] - 6]] : []
				], "rush", 2 + lit);
			}
			const [x, y, r] = B.hip;
			gland(k, b(x + r * .1, y - r * .3), r);
		},
		nape: (k) => {
			const l = k.limbs.find((l) => l.front && !l.far);
			gland(k, [l.top[0] - 1, l.top[1] - 1], k.B.chest[2] * .85);
		}
	},
	stinger: {
		tail: (k) => sting(k),
		paint: (k) => {
			const { tip } = k.memo;
			if (!tip) return;
			const t = k.tick * .05 % 1, Y = k.zy(tip[1]) + t * t * 26, c = k.hex("#c4f76c");
			k.put(k.zx(tip[0]), Y, c);
			k.put(k.zx(tip[0]), Y + 1, c);
		}
	},
	club: { tail: (k) => {
		const { out, tube, p, B, g } = k, [x, y] = tailRoot(k), w = p.tail, s = clamp(B.hip[2] / 13, .85, 1.3), long = Math.min(33 * s, x - (172 - 110 / (k.zy(1) - k.zy(0))) - 17 * s), e = [x - long + w * 10, y + 6 * s - w * 38];
		k.tailLine = [
			[
				x + 2,
				y,
				6 * s
			],
			[
				x - long * .4,
				y + 9 * s - w * 12,
				4.8 * s
			],
			[
				x - long * .75,
				y + 10 * s - w * 27,
				4 * s
			],
			[...e, 3.6 * s]
		];
		out.stamp(tube(k.tailLine, { hatch: 0 }), g.tailCoat || g.coat);
		const c = [e[0] - 4 * s, e[1]], stud = (a, from, to, r, add) => out.stamp(tube([[
			c[0] + Math.cos(a) * from * s,
			c[1] + Math.sin(a) * from * s * .9,
			r * s
		], [
			c[0] + Math.cos(a) * to * s,
			c[1] + Math.sin(a) * to * s * .9,
			r * .72 * s
		]], {
			hatch: 0,
			add
		}), "club");
		loop$1(7, (i) => stud(.75 + i * .8, 7, 12.6, 2.9, 1));
		out.stamp(tube([[
			c[0] + 1.6 * s,
			c[1],
			7.6 * s
		], [
			c[0] - 1.6 * s,
			c[1],
			7.8 * s
		]], { hatch: 0 }), "club");
		for (const [dx, dy] of [
			[-3, -2.4],
			[3, .4],
			[-1.6, 3.8]
		]) out.stamp(tube([[
			c[0] + dx * s,
			c[1] + dy * s,
			2.2 * s
		], [
			c[0] + (dx - .8) * s,
			c[1] + (dy - .8) * s,
			1.7 * s
		]], {
			hatch: 0,
			add: 1
		}), "club");
	} },
	whip: {
		tail: (k) => lash(k),
		paint: (k) => {
			const c = k.hex("#ffffff");
			if (k.p.tail > .5 || k.tick % 26 < 3) for (const tip of k.tips || []) {
				const [x, y] = [k.zx(tip[0]), k.zy(tip[1])];
				loop$1(6, (i) => loop$1(5, (q) => {
					if (q > 1) k.put(x + Math.cos(i * 1.05) * q * 1.6, y + Math.sin(i * 1.05) * q * 1.6, c);
				}));
			}
		}
	},
	third: {
		head: (k) => {
			const { D } = k, s = clamp(span$1(D), .8, 1.1), [x, y] = D.eye;
			eyeStalk(k, [x - 1.5 * s, Math.max(crown(D) + 2, y - 7 * s)], s);
		},
		paint: (k) => {
			for (const stalk of k.memo.stalks || []) stalkEye(k, stalk);
		}
	},
	echo: {
		ear: ({ out, poly, blank, h, D, g, tick }, ox, far) => {
			const [x, y] = earRoot(D), s = Math.max(.8, span$1(D)), turn = (tick % 40 < 4 ? .14 : 0) + (far ? .3 : 0), c = Math.cos(turn), n = Math.sin(turn), at = (P) => P.map(([u, v]) => h([x + ox + (u * c - v * n) * s, y + 2 + (u * n + v * c) * s])), T = blank();
			poly(T, at([
				[5, 2],
				[9, -9],
				[9, -22],
				[3, -36],
				[-1, -42],
				[-9, -33],
				[-15, -22],
				[-14, -9],
				[-6, 2]
			]), 3);
			out.stamp(T, g.headCoat || g.coat, { far });
			const I = poly(blank(), at([
				[3, -2],
				[6, -10],
				[6, -21],
				[1, -33],
				[-1, -36],
				[-7, -29],
				[-11, -20],
				[-10, -9],
				[-4, -1]
			]), 2);
			poly(I, at([
				[3, -2],
				[6, -10],
				[6, -21],
				[1, -33],
				[0, -14]
			]), 3);
			out.stamp(I, "pink", {
				far,
				line: false
			});
			loop$1(5, (i) => out.stamp(poly(blank(), at([
				[-9 + i * .6, -8 - i * 5],
				[5 - i * .4, -10 - i * 5],
				[5 - i * .4, -8.6 - i * 5],
				[-9 + i * .6, -6.6 - i * 5]
			]), 1), "pink", {
				far,
				line: false
			}));
		},
		paint: ({ h, D, put, zx, zy, hex, tick }) => {
			const [x, y] = h([D.lip[0][0] + 2, D.lipY - 1]), X = zx(x), Y = zy(y);
			loop$1(3, (i) => {
				const t = (tick * .035 + i / 3) % 1, r = 5 + t * 30, c = hex(t < .4 ? "#ffffff" : t < .75 ? "#a8e8ff" : "#5aa8e0");
				for (let a = -.75; a <= .75; a += 1 / r) if (X + r < 398 && (t < .6 || Math.floor(a * r) % 3)) put(X + Math.cos(a) * r, Y + Math.sin(a) * r, c);
			});
		}
	},
	hound: {
		head: ({ out, tube, h, a3, D, poly, blank }) => {
			const [x, y] = muzzle(D), s = Math.max(.85, span$1(D));
			out.stamp(tube([a3(h([x - 2.4 * s, y]), 4.4 * s), a3(h([x + 1.6 * s, y + .4]), 4.8 * s)], {
				hatch: 0,
				add: -1
			}), "wet");
			out.stamp(poly(blank(), [
				[x - 1, y - 3 * s],
				[x + 2, y - 3 * s],
				[x + 2, y - 1.6 * s],
				[x - 1, y - 1.6 * s]
			].map(h), 5), "wet", { line: false });
		},
		paint: ({ h, D, put, zx, zy, hex, tick }) => {
			const [x, y] = h(muzzle(D)), X = zx(x) + 5, Y = zy(y) + 1;
			loop$1(3, (i) => {
				const c = hex([
					"#fff3c0",
					"#e8b8f0",
					"#b8f0c0"
				][i]);
				loop$1(26, (q) => {
					const u = 4 + q * 1.3;
					if ((q + tick * 2 + i * 9) % 26 > 15) return;
					const wob = Math.sin(u * .26 + tick * .25 + i * 2) * (1 + u * .1) + (i - 1) * u * .34;
					put(X + u, Y + wob, c);
					put(X + u, Y + wob + 1, c);
				});
			});
		}
	},
	skin: { belly: (k) => {
		const { out, tube, g, tick } = k, w = wave(tick, .3) * .5;
		loop$1(4, (i) => {
			const [x, y, r] = flank(k, .24 + i * .15, .78), sag = r * .12 + 1.5 + i % 2 * 1.5;
			out.stamp(tube([
				[
					x - 4,
					y - 1,
					r * .26
				],
				[
					x + w,
					y + sag,
					r * .3
				],
				[
					x + 4,
					y - 1,
					r * .26
				]
			], {
				hatch: 0,
				mark: (X, Y, v) => clamp(v, 2, 3)
			}), g.coat);
		});
		loop$1(5, (i) => {
			const [x, y, r] = flank(k, .2 + i * .14, .3);
			crease(k, [
				[x + 2, y],
				[x - 2, y + r * .22],
				[x + 1, y + r * .44]
			], -1);
		});
	} },
	trigger: {
		limb: (k, { bend, low, top, far, front }) => {
			if (far) return;
			const r = shank(k.B);
			loop$1(9, (i) => {
				const u = .42 + i / 22, [p, q, v] = u < .5 ? [
					top,
					bend,
					u * 2
				] : [
					bend,
					low,
					u * 2 - 1
				], side = i % 2 ? 1 : -1;
				(k.hairs ||= []).push([
					p[0] + (q[0] - p[0]) * v + side * r,
					p[1] + (q[1] - p[1]) * v,
					side * (7 + i * 5 % 6),
					-4 - i * 3 % 5,
					i + (front ? 9 : 0)
				]);
			});
		},
		over: (k) => {
			if (worn(k.g, "spines", "plates")) {
				loop$1(20, (i) => {
					const [x, y] = flank(k, .16 + i * .036, .97);
					(k.hairs ||= []).push([
						x,
						y - 1,
						-5 + i * 5 % 9,
						7 + i * 7 % 6,
						i
					]);
				});
				return;
			}
			loop$1(30, (i) => {
				const [x, y] = ridge(k, .01 + i * .03);
				(k.hairs ||= []).push([
					x,
					y + 1,
					-7 + i * 5 % 9,
					-12 - i * 7 % 10,
					i
				]);
			});
		},
		paint: ({ hairs = [], put, zx, zy, hex, tick }) => {
			const dark = hex("#1b1726"), tip = hex("#ffe04a"), hot = hex("#ffffff");
			for (const [x, y, dx, dy, i] of hairs) {
				const j = wave(tick, 1.7, i * 1.3) * 1.3, n = Math.ceil(Math.hypot(dx, dy));
				loop$1(n + 1, (q) => {
					const u = q / n;
					put(zx(x + dx * u * u + j * u), zy(y + dy * u + Math.abs(dx) * .12 * u * u), u > .8 ? (tick + i) % 9 < 2 ? hot : tip : dark);
				});
			}
		}
	},
	ragdoll: {
		pose: (p) => ({
			head: p.head + .1 + Math.sin((p.tick || 0) * .16) * .09,
			hy: p.hy + 2,
			tail: p.tail + Math.sin((p.tick || 0) * .16) * .14
		}),
		belly: (k) => {
			const { out, poly, blank, zx, zy } = k, at = bodyMap(k);
			[
				...k.g.look.has.includes("glow") ? [] : [[
					.42,
					.04,
					.36,
					"slate",
					.25
				], [
					.63,
					.06,
					.34,
					"calico",
					-.2
				]],
				[
					.7,
					.42,
					.44,
					"slate",
					.12
				],
				[
					.33,
					.42,
					.46,
					"calico",
					-.1
				],
				[
					.52,
					.56,
					.42,
					"cream",
					.2
				]
			].forEach(([t, v, size, ramp, turn], n) => {
				const low = worn(k.g, "glow"), [x, y, r] = flank(k, t, v + (low ? .14 : 0)), R = r * size * (low ? .84 : 1), c = Math.cos(turn), q = Math.sin(turn), to = (a, e) => [x + (a * c - e * q) * R, y + (a * q + e * c) * R], P = [
					[-.95, -.75],
					[.1, -.9],
					[.9, -.7],
					[.98, .15],
					[.8, .85],
					[-.2, .92],
					[-.9, .7]
				].map(([a, e], i) => to(a * (.9 + .2 * chance$2(i + n * 7)), e * (.9 + .2 * chance$2(i + n * 13)))), T = poly(blank(), P, 3);
				poly(T, [
					to(-.7, -.62),
					to(.65, -.6),
					to(.3, .05),
					to(-.72, .2)
				], 4);
				for (let i = 0; i < T.length; i++) if (T[i] >= 0 && (out.t[i] < 0 || at(i).v > 1)) T[i] = -1;
				out.stamp(T, ramp);
				const seams = blank();
				P.forEach((a, i) => {
					const e = P[(i + 1) % P.length], m = Math.hypot(e[0] - a[0], e[1] - a[1]), steps = Math.max(1, Math.round(m / 4));
					loop$1(steps, (w) => {
						const u = (w + .5) / steps, X = a[0] + (e[0] - a[0]) * u, Y = a[1] + (e[1] - a[1]) * u, dx = -(e[1] - a[1]) / m, dy = (e[0] - a[0]) / m;
						for (const o of [
							-1.4,
							-.5,
							.5,
							1.4
						]) {
							const i = (zy(Y + dy * o) | 0) * 400 + (zx(X + dx * o) | 0);
							if (out.t[i] >= 0 && at(i).v < 1) seams[i] = 1;
						}
					});
				});
				out.stamp(seams, "wet", { line: false });
			});
		}
	}
};
const eyeStalk = (k, root, s, { lag = 0, up = 1, lean = 7, size = 1 } = {}) => {
	const { out, tube, h, a3, g, tick, p } = k, sway = wave(tick, .16, lag) * 1.6 - p.head * 5 - p.dx * .12, coat = tint(g.face || g.headCoat || g.coat, "pink", .35), tip = [root[0] + lean * s + sway, root[1] - 17 * s * up + Math.abs(sway) * .3];
	const P = [
		[...root, 2.8 * s],
		[
			root[0] - 1 * s + sway * .2,
			root[1] - 7 * s * up,
			2.1 * s
		],
		[
			root[0] + lean * .28 * s + sway * .6,
			root[1] - 14 * s * up,
			1.8 * s
		],
		[...tip, 2 * s]
	];
	out.stamp(tube(P.map(([a, c, r]) => a3(h([a, c]), r)), {
		hatch: 0,
		mark: (X, Y, v, t) => Math.floor(t * 9) % 3 === 2 ? Math.max(1, v - 1) : v
	}), coat);
	const at = h([tip[0] + 1.5 * s, tip[1] - .5]);
	(k.memo.stalks ||= []).push([
		...at,
		lag,
		size
	]);
	out.stamp(tube([[...at, 5.4 * s * size], [
		at[0] + .4,
		at[1],
		5.4 * s * size
	]], { hatch: 0 }), coat);
};
const stalkEye = ({ D, g, put, zx, zy, hex, tick }, [sx, sy, lag, size]) => {
	const X = Math.round(zx(sx)) + 1, Y = Math.round(zy(sy)), shut = (tick + lag * 11) % 53 < 3, iris = (g.iris || D.iris).map(hex), R = clamp(Math.round(4.2 * span$1(D) * size * (zy(1) - zy(0))), 3, 5), roam = R > 3 ? 1 : 0, lx = roam + Math.round(wave(tick, .07, lag) * (roam || .6)), ly = Math.round(wave(tick, .11, 2 + lag * 2) * roam), ink = hex("#120d1c");
	for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) {
		const d = (u * u + v * v) / (R + .4) ** 2;
		if (d > 1) continue;
		const e = (u - lx + .5) ** 2 + (v - ly + .5) ** 2;
		put(X + u, Y + v, shut ? v === 0 ? ink : hex(RAMP[g.coat][3]) : d > .78 ? ink : e < 1 ? ink : e < (R > 3 ? 5 : 3) ? iris[v < ly ? 0 : 1] : hex("#fffbe8"));
	}
	if (!shut) put(X + lx - 1, Y + ly - 1, hex("#ffffff"));
};
const sting = (k, { ramp = "scute", fat = 1, fur = 0, mark } = {}) => {
	const { out, tube, spline, p, B, tick } = k, [x, y] = tailRoot(k), w = p.tail, stab = clamp(w, 0, 1), s = clamp(B.hip[2] / 13, .85, 1.35), far = towering(k) ? k.back(1)[0] - 26 * s : nose(k) - 14 * s, ex = x - 1 + w * 30 + stab * Math.max(0, far - x - 29), turn = -stab * .75, c = Math.cos(turn), q = Math.sin(turn);
	const ey = Math.min(y - 45 * s, roof(k, ex + 12 * s) - (21 - 9 * stab) * s), rise = y - 45 * s - ey, S = spline([
		[
			x,
			y,
			6 * s
		],
		[
			x - 14 * s,
			y - 6,
			5.6 * s
		],
		[
			x - 22 * s,
			y - 21 * s - rise * .4,
			5 * s
		],
		[
			x - 16 * s + (ex - x) * .3,
			y - 37 * s - rise * .85 - stab * 9,
			4.5 * s
		],
		[
			ex,
			ey,
			4 * s
		]
	], 40), n = S.length - 1, e = S[n], lit = wave(tick, .3) > 0 ? 1 : 0;
	for (let i = 0; i < 8; i++) {
		const q = S[Math.floor(i / 8 * n)], z = S[Math.floor((i + .8) / 8 * n)];
		out.stamp(tube([[
			q[0],
			q[1],
			q[2] * 1.1 * fat
		], [
			z[0],
			z[1],
			z[2] * .86 * fat
		]], {
			hatch: 0,
			fur,
			mark
		}), ramp);
	}
	const at = (dx, dy, r) => [
		e[0] + (dx * c - dy * q) * s,
		e[1] + (dx * q + dy * c) * s,
		r * s
	];
	edged(out, tube([
		at(10, 6, 2.4),
		at(14.5, 10, 1.6),
		at(15.5, 15, 1),
		at(13, 20, .2)
	], {
		hatch: 0,
		add: 1
	}));
	out.stamp(tube([
		at(1, -.5, 3.4),
		at(5, .5, 5.4),
		at(9, 4, 4.4),
		at(11.5, 7.5, 2.4)
	], { hatch: 0 }), "scute");
	out.stamp(tube([at(5.4, 1.6, 2.6), at(8, 4, 2)], {
		hatch: 0,
		add: lit
	}), "toxin", { line: false });
	k.memo.tip = at(13, 20, 0);
};
const lash = (k, { lag = 0, lift = 0, pull = 1, far = 0, back = 0 } = {}) => {
	const { out, tube, p, B, g, tick } = k, [x, y] = tailRoot(k), w = p.tail * pull, reach = clamp(w, 0, 1), s = clamp(B.hip[2] / 13, .85, 1.2), u = (i) => wave(tick, .22, lag - i * .8) * 1.6 * i, long = 1 + reach * (((towering(k) ? k.back(1)[0] - 12 : Math.min(nose(k) + 12, 172 + 211 / (g.size || 1))) - x) / (20 * s + 96) - 1);
	const over = (dx, dy, r) => {
		const X = x + dx * (dx > 0 ? long : 1);
		return [
			X,
			Math.min(y + dy, roof(k, X) - 4),
			r
		];
	};
	const P = [
		[
			x + 2,
			y,
			5 * s
		],
		[
			x - 13 * s,
			y + 5 - w * 8,
			4 * s
		],
		[
			x - 26 * s - back * .5 + u(1),
			y - 6 * s - w * 10,
			3.2 * s
		],
		over(-27 * s - back + u(1.6) + w * 8, -26 * s - lift * .5, 2.6 * s),
		over(-12 * s - back + u(2) + w * 34, -42 * s - reach * 8 - lift, 2.1 * s),
		over(5 * s + u(2.6) + w * 62, -50 * s + w * 10 - lift, 1.6),
		over(18 * s + u(3) + w * 82, -43 * s + w * 20 - lift, 1.1),
		over(20 * s + u(3) + w * 96, -33 * s + w * 44 - lift, .7)
	];
	k.tailLine = P;
	out.stamp(tube(P, {
		hatch: 0,
		mark: (X, Y, v, t) => t > .35 && Math.floor(t * 22) % 2 ? Math.max(1, v - 1) : v
	}), g.tailCoat || g.coat, { far });
	out.stamp(tube(P.slice(-3), {
		hatch: 0,
		add: 1
	}), "gore", {
		line: false,
		far
	});
	(k.tips ||= []).push(P.at(-1));
};
const lamps = (k) => {
	const { out, tube, tick, B } = k, size = clamp(B.mid[2] / 13, .8, 1.35), { n, at } = lampRow(k);
	loop$1(n, (i) => {
		const [x, y] = lampSpot(k, at(i), i), on = (i + (tick >> 2)) % 6 < 2 ? 1 : 0, r = (i % 2 ? 2.5 : 3.6) * size;
		out.stamp(tube([[
			x,
			y,
			r + 1.2
		], [
			x + .5,
			y,
			r + 1.2
		]], {
			hatch: 0,
			add: -2
		}), "lamp");
		out.stamp(tube([[
			x,
			y,
			r
		], [
			x + .5,
			y,
			r
		]], {
			hatch: 0,
			add: on
		}), "lamp", { line: false });
	});
	const m = Math.round(n * 1.4);
	loop$1(m, (i) => {
		const [x, y] = flank(k, at(i * (n - 1) / (m - 1)), -.84);
		out.stamp(tube([[
			x,
			y,
			1.5 * size
		], [
			x + .4,
			y,
			1.5 * size
		]], {
			hatch: 0,
			add: (i + (tick >> 1)) % 9 < 3 ? 1 : 0
		}), "lamp", { line: false });
	});
};
const beat = ({ tick }) => [
	1.12,
	1.2,
	1.06,
	1,
	1,
	1.08,
	1,
	1,
	1,
	1
][tick % 10];
const gland = (k, c, r) => {
	const R = clamp(r * .4, 4.2, 8) * (worn(k.g, "dread", "glow") ? .8 : 1) * beat(k), lit = beat(k) > 1.05 ? 1 : 0;
	loop$1(5, (i) => {
		const a = -.6 + i * 1.15;
		thread(k, [
			c,
			[c[0] + Math.cos(a) * R * 1.5 + 1, c[1] + Math.sin(a) * R * 1.5 - 1],
			[c[0] + Math.cos(a + .25) * R * 2.3, c[1] + Math.sin(a + .25) * R * 2.3]
		], "rush", 2 + lit);
	});
	for (const o of [-1, 1]) thread(k, [
		c,
		[c[0] + o * R * .7, c[1] - R * 1.4],
		[c[0] + o * R * .5 - 2, c[1] - R * 2.6]
	], "rush", 2 + lit);
	k.out.stamp(k.tube([[
		c[0] - R * .5,
		c[1] + 1,
		R
	], [
		c[0] + R * .55,
		c[1] - 1,
		R * .82
	]], {
		hatch: 0,
		add: lit
	}), "rush");
};
const ONE = /* @__PURE__ */ new Set(["tail", "ear"]);
const wear = (g, extra, ids) => {
	const looks = [
		g.look,
		...extra.filter((l) => l.hide),
		...extra.filter((l) => !l.hide && !l.top),
		...extra.filter((l) => l.top)
	].filter(Boolean).map(({ belly, hide, data, top, genes, build, ...look }) => hide ? {
		...look,
		[g.skirt || g.drape || g.shag || (g.bodyData || BODY[g.body]).shell || (g.bodyData || BODY[g.body]).quills ? "over" : "body"]: hide
	} : belly ? {
		...look,
		[g.skirt || g.drape || g.shag || (g.bodyData || BODY[g.body]).shell && ids.includes("plates") ? "over" : "body"]: belly
	} : look);
	const names = [...new Set(looks.flatMap((l) => Object.keys(l)))].filter((name) => name !== "has"), headData = extra.reduce((D, l) => l.data?.(D) ?? D, g.headData || HEAD[g.head]);
	const look = Object.fromEntries(names.map((name) => {
		const all = looks.map((l) => l[name]).filter(Boolean);
		return [name, name === "pose" ? (p) => all.reduce((a, f) => ({
			...a,
			...f(a)
		}), p) : ONE.has(name) ? all.at(-1) : (...a) => all.forEach((f) => f(...a))];
	}));
	const bodyData = extra.some((l) => l.build) ? extra.reduce((B, l) => l.build?.(B) ?? B, g.bodyData || BODY[g.body]) : g.bodyData;
	return {
		...extra.reduce((q, l) => l.genes?.(q) ?? q, g),
		...bodyData && { bodyData },
		headData,
		look: {
			...look,
			has: [...g.look?.has || [], ...ids]
		}
	};
};
const mutate = (g, ids) => wear(g, ids.flatMap((id) => {
	const { after, ...look } = unique(g, id)?.look || {}, one = {
		...MUTANTS[id],
		...look
	};
	return after ? [one, { paint: after }] : [one];
}), ids);
// ../prototype5/gore.js
RAMP.tongue = [
	"#260a24",
	"#54204a",
	"#7f3568",
	"#a65084",
	"#c478a0",
	"#e2a6c0"
];
RAMP.gut = [
	"#2c0610",
	"#6a0f1e",
	"#a81a26",
	"#dc3a34",
	"#f0605a",
	"#ffb0a0"
];
const jag = (n) => [
	0,
	1.4,
	.4,
	2,
	.8,
	1.7
][(Math.round(n) % 6 + 6) % 6];
const bone = ({ out, tube }, [x, y], [dx, dy], r, len) => {
	const e = [x + dx * len, y + dy * len], knob = (s) => tube([[
		e[0] - dy * r * s,
		e[1] + dx * r * s,
		r * 1.15
	], [
		e[0] - dy * r * s + .4,
		e[1] + dx * r * s,
		r * 1.15
	]], {
		hatch: 0,
		add: 1
	});
	out.rim = true;
	out.stamp(tube([[
		x,
		y,
		r * .85
	], [...e, r * .85]], { hatch: 0 }), "bone");
	out.stamp(knob(1), "bone");
	out.stamp(knob(-1), "bone");
	out.rim = false;
};
const bleed = ({ zx, zy, put, hex, tick, memo }) => {
	for (const [n, [x, y]] of (memo.wounds || []).entries()) {
		const X = Math.round(zx(x)), Y = Math.round(zy(y)), red = hex("#dc3a34"), dark = hex("#a81a26");
		for (const o of [0, .5]) {
			const t = (tick * .045 + n * .3 + o) % 1, at = Y + t * t * (296 + OY - Y);
			if (at < 296 + OY - 1) {
				put(X + n % 2 + o * 4 - 1, at, red);
				put(X + n % 2 + o * 4 - 1, at + 1, red);
				put(X + n % 2 + o * 4 - 1, at + 2, dark);
			}
		}
		for (let i = -6; i <= 6; i++) {
			put(X + i, 296 + OY, Math.abs(i) > 4 ? dark : red);
			if (Math.abs(i) < 5) put(X + i, 296 + OY + 1, dark);
		}
	}
};
const wound = (k, at) => {
	(k.memo.wounds ||= []).push(at);
};
const HURT$1 = {
	head: {
		data: (D) => ({
			...D,
			bare: 1,
			lame: 1,
			tongue: void 0,
			trunk: D.trunk?.slice(0, Math.ceil(D.trunk.length * .55)),
			tusks: D.tusks?.map((P) => P.slice(0, Math.max(2, Math.ceil(P.length * .55)))),
			jaw: {
				...D.jaw,
				at: [D.jaw.at[0] - 1, D.jaw.at[1] + 3.5]
			}
		}),
		pose: (p) => ({
			jaw: .62 + (p.jaw || 0) * .35 + wave(p.tick || 0, .21) * .09,
			hy: p.hy + 2
		}),
		head: (k) => {
			const { out, tube, poly, blank, h, j, D, tick, tooth, a3 } = k, s = span$1(D), J = D.jaw, sway = wave(tick, .21, 1) * 2.4;
			for (const [x, w] of [[-1, 1.5], [3, 1.2]]) out.stamp(tube([a3(h([J.at[0] + x, J.at[1] - 5.5]), w), a3(j([x + .6, .5]), w)], { hatch: 0 }), "gut", { line: false });
			const tip = J.teeth[0][0] - 2, root = j([tip - 5, -1]), lip = j([tip + 1, 0]);
			out.stamp(tube([
				a3(root, 1.8 * s),
				a3(lip, 2.4 * s),
				[
					lip[0] + 1.6 + sway * .3,
					Math.min(291, lip[1] + 4 * s),
					3.1 * s
				],
				[
					lip[0] + 1.4 + sway * .6,
					Math.min(292, lip[1] + 6.5 * s),
					3.3 * s
				]
			], {
				hatch: 0,
				add: 1
			}), "tongue");
			out.stamp(tube([[
				lip[0] + .4,
				lip[1] + .5,
				.5
			], [
				lip[0] + 1.6 + sway * .5,
				Math.min(291, lip[1] + 6 * s),
				.5
			]], {
				hatch: 0,
				mark: () => 1
			}), "tongue", { line: false });
			if (D.trunk || D.tusks) for (const P of [D.trunk, ...D.tusks || []].filter(Boolean)) {
				const [x, y, r] = P.at(-1), i = P === D.trunk ? (P.length - 1) ** 2 * Math.min(1, k.p.jaw * 1.6) : 0, q = h([x + i * 1.6, y - i * 3.2]);
				out.stamp(tube([[
					q[0] - r * .3,
					q[1],
					r * .95
				], [
					q[0] + r * .3,
					q[1] + .6,
					r * .9
				]], { hatch: 0 }), "gut");
				wound(k, [q[0], q[1] + r]);
			}
			if (!D.trunk) tooth(h, D.fangs?.[0]?.[0] - 3 || D.lip[0][0] - 4, D.lipY, 4.6 * s, 3);
			if (!D.flat && !D.trunk) out.stamp(poly(blank(), [
				[tip - 9, .5],
				[tip - 7, -3.4],
				[tip - 5.4, .5]
			].map(j), 4), "bone", { line: false });
			wound(k, j([tip - 7, 4]));
		},
		paint: bleed
	},
	legs: {
		pose: (p) => ({
			dy: p.dy + 1.5,
			tilt: p.tilt + .035 + wave(p.tick || 0, .3) * .012
		}),
		sever: (k, leg, lift) => {
			const { out, tube, limbs, B, zx, zy, tick, memo } = k, old = [out.t.slice(), out.r.slice()], hairs = k.hairs?.length, gut = out.ramp("gut"), r = shank(B);
			const keep = (cut, [dx, dy], side) => {
				const X = zx(cut[0]), Y = zy(cut[1]), got = [];
				for (let i = 0; i < 400 * Math.min(312, 296 + OY); i++) {
					if (out.t[i] === old[0][i] && out.r[i] === old[1][i]) continue;
					const u = i % 400 - X, v = (i / 400 | 0) - Y, d = (u * dx + v * dy) * side - jag(u * dy - v * dx);
					if (d >= 0) got.push([
						i,
						d < 2.4 ? 2 + (i % 3 > 0) : out.t[i],
						d < 2.4 ? gut : out.r[i]
					]);
				}
				return got;
			};
			const size = ({ foot, low, bend }) => Math.hypot(foot[0] - low[0], foot[1] - low[1]) + Math.hypot(low[0] - bend[0], low[1] - bend[1]);
			leg([
				0,
				0,
				0
			]);
			const stood = limbs.pop(), n = size(stood), at = clamp(n * .42, 8.5, 15), cutA = up(stood, at), foot = keep(cutA, [0, 1], 1);
			if (k.hairs) k.hairs.length = hairs || 0;
			out.t.set(old[0]);
			out.r.set(old[1]);
			leg([
				lift[0] + wave(tick, .5) * 1.6,
				lift[1] - 1,
				lift[2] || 0
			]);
			const raised = limbs.at(-1), cutB = up(raised, Math.max(at + 8, n * .86)), a = up(raised, Math.max(at + 2, n * .6)), m = Math.hypot(a[0] - cutB[0], a[1] - cutB[1]) || 1, dir = [(a[0] - cutB[0]) / m, (a[1] - cutB[1]) / m], stump = keep(cutB, dir, -1);
			out.t.set(old[0]);
			out.r.set(old[1]);
			const away = Math.round(9 * (zx(1) - zx(0)));
			cutA[0] -= 9;
			out.rim = true;
			out.stamp(tube([[
				cutA[0],
				cutA[1] + 2,
				clamp(r * .4, 1.1, 2.2)
			], [
				cutA[0] + .4,
				cutA[1] - 3,
				clamp(r * .4, 1.1, 2.2)
			]], {
				hatch: 0,
				add: 1
			}), "bone");
			out.rim = false;
			for (const [i, t, q] of foot) {
				out.t[i - away] = t;
				out.r[i - away] = q;
			}
			bone(k, [cutB[0] - dir[0] * 2, cutB[1] - dir[1] * 2], dir, clamp(r * .36, 1.2, 2.2), clamp(r * 1.7, 6, 10));
			for (const [i, t, q] of stump) {
				out.t[i] = t;
				out.r[i] = q;
			}
			wound(k, [cutB[0] - 2, cutB[1]]);
			memo.lost = cutA;
		},
		paint: bleed
	},
	tail: {
		cut: (k, root) => {
			k.tips = k.memo.tip = void 0;
			const { out, zx, zy, tick } = k, X = zx(root[0]), Y = zy(root[1]), all = [], gut = out.ramp("gut");
			let far = 0;
			for (let i = 0; i < 400 * Math.min(312, 296 + OY); i++) if (out.t[i] >= 0) {
				const d = Math.hypot(i % 400 - X, (i / 400 | 0) - Y);
				all.push([i, d]);
				far = Math.max(far, d);
			}
			const bob = far < 24, L = bob ? far * .6 : clamp(far * .3, 7, 15), off = bob ? all.map(([i]) => [
				i % 400,
				i / 400 | 0,
				out.t[i],
				out.r[i]
			]) : [];
			let sx = 0, sy = 0, n = 0;
			for (const [i, d] of all) {
				const e = d - L - jag(i % 400 + (i / 400 | 0) - OY) + 1;
				if (e > 0) {
					if (!bob) off.push([
						i % 400,
						i / 400 | 0,
						e < 2.2 ? 2 : out.t[i],
						e < 2.2 ? gut : out.r[i]
					]);
					out.t[i] = -1;
				} else if (e > -2.4) {
					out.t[i] = 3;
					out.r[i] = gut;
					sx += i % 400;
					sy += i / 400 | 0;
					n++;
				}
			}
			if (!n) return;
			const size = zy(1) - zy(0), end = [root[0] + (sx / n - X) / size, root[1] + (sy / n - Y) / size], m = Math.hypot(end[0] - root[0], end[1] - root[1]) || 1, dir = [(end[0] - root[0]) / m, (end[1] - root[1]) / m];
			const stump = [out.t.slice(), out.r.slice()];
			bone(k, end, dir, 1.4, 5);
			for (let i = 0; i < 400 * Math.min(312, 296 + OY); i++) if (stump[0][i] >= 0) {
				out.t[i] = stump[0][i];
				out.r[i] = stump[1][i];
			}
			wound(k, [end[0] + dir[0] * 3, end[1] + 2]);
			if (off.length < 6) return;
			const xs = off.map((p) => p[0]), ys = off.map((p) => p[1]), w = Math.max(...xs) - Math.min(...xs), tall = Math.max(...ys) - Math.min(...ys), lie = tall > w, x0 = Math.min(...xs), y1 = Math.max(...ys), y0 = Math.min(...ys), long = lie ? tall : w, heel = Math.min(X, zx(172 + k.B.hindX - 12)), left = Math.max(3, Math.round(heel - long - 5)), flick = Math.sin(tick * .45) > .55 ? 1 : 0;
			for (const [x, y, t, q] of off) {
				const u = lie ? y1 - y : x - x0, v = lie ? x - x0 : y - y0, high = lie ? w : tall, lift = flick * Math.round(Math.max(0, 1 - u / long * 1.6) * 4), i = (296 + OY - 1 - high + v - lift) * 400 + left + u;
				if (i >= 0 && i < 400 * Math.min(312, 296 + OY)) {
					out.t[i] = t;
					out.r[i] = q;
				}
			}
		},
		paint: bleed
	}
};
const maim = (g, parts) => wear(g, parts.map((id, i) => i ? {
	...HURT$1[id],
	paint: void 0
} : HURT$1[id]), []);
// ../prototype5/hybrid.js
const mix = (a, b, t) => "#" + [
	1,
	3,
	5
].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const blend$1 = (coat, toward, t = .3) => {
	if (!coat || !toward || coat === toward || !RAMP[coat] || !RAMP[toward]) return coat;
	const name = `${coat}>${toward}@${t}`;
	RAMP[name] ||= RAMP[coat].map((c, i) => mix(c, RAMP[toward][i], t));
	return name;
};
const LEGS$1 = {
	hindX: -35,
	foreX: 21,
	hock: [-4, -15],
	seg: [
		19,
		17,
		17,
		17
	],
	shin: 1
};
const mean = (...v) => v.reduce((a, b) => a + b) / v.length;
const bulk = (B) => mean(B.hip[2], B.mid[2], B.chest[2]);
const clearance = (B) => -mean(B.hip[1] + B.hip[2], B.chest[1] + B.chest[2]);
const at = (v, k) => v.map((n) => n * k);
const deep = (v, k, key) => typeof v === "number" ? v * k : Array.isArray(v) ? v.map((n) => deep(n, k)) : v && typeof v === "object" ? resizeHead(v, k) : v;
const KEEP = /* @__PURE__ */ new Set([
	"ear",
	"eyeMap",
	"iris",
	"earTone",
	"earOver",
	"toothEdge",
	"rest",
	"tone",
	"ramp",
	"shut",
	"at",
	"flow",
	"slim"
]);
const TONED = /* @__PURE__ */ new Set([
	"planes",
	"headMark",
	"earPlanes",
	"near",
	"far",
	"lock"
]);
const resizeHead = (D, k) => Object.fromEntries(Object.entries(D).map(([key, v]) => [key, KEEP.has(key) && !(key === "at" && D.p) ? v : TONED.has(key) && Array.isArray(v) ? v.map(([t, P]) => [t, deep(P, k)]) : key === "toothSize" ? v * k : deep(v, k)]));
const HEAD_KEYS = [
	"neck",
	"neckMark",
	"face",
	"mane",
	"crest",
	"crestAt",
	"crestTop",
	"crestShade",
	"crestUp",
	"tufts",
	"beard"
];
const BODY_KEYS = [
	"mark",
	"saddle",
	"shag",
	"skirt",
	"drape",
	"ridge"
];
const TAIL_KEYS = [
	"tail",
	"tailShape",
	"tailFur",
	"tailMark",
	"mane"
];
const take = (g, keys) => Object.fromEntries(keys.filter((k) => g[k] !== void 0).map((k) => [k, g[k]]));
const LONG$1 = {
	cat: 36,
	brush: 25,
	tuft: 32,
	cord: 12,
	plume: 31,
	stub: 9
};
const DROP = {
	cat: 16,
	brush: 34,
	tuft: 18,
	cord: 38,
	plume: 6,
	stub: 9
};
const fitTail = (g, B, size, want) => {
	const S = g.tailShape?.length ? g.tailShape : null, fur = g.tailFur || 0;
	const long = S ? Math.max(1, ...S.map(([x, , r]) => r + fur - x)) : LONG$1[g.tail] ?? 30, drop = S ? Math.max(1, ...S.map(([, y, r]) => y + r + fur)) : DROP[g.tail] ?? 20;
	return Math.min(want, (112 / size + B.hip[0] - B.hip[2]) / long, (-B.hip[1] + 4) / drop);
};
const hung = (g, lift) => Object.fromEntries(["shag", "skirt"].filter((k) => g[k]).map((k) => [k, g[k].map(([P, ...how]) => [P.map(([x, y, r]) => [
	x,
	Math.min(y - lift, Math.max(y, -r - 5)),
	r
]), ...how])]).concat(g.drape ? [["drape", g.drape.map((d) => ({
	...d,
	line: d.line.map(([x, y]) => [x, y - lift])
}))]] : []));
const steep = (g, toward, t) => {
	const dye = (c) => blend$1(c, toward, t), hair = (list) => list?.map(([P, c, ...how]) => [
		P,
		dye(c),
		...how
	]);
	return {
		...g,
		coat: dye(g.coat),
		...Object.fromEntries([
			"neck",
			"face",
			"mane",
			"legCoat",
			"tailCoat",
			"crest",
			"beard"
		].filter((k) => g[k]).map((k) => [k, dye(g[k])])),
		...g.skirt && { skirt: hair(g.skirt) },
		...g.shag && { shag: hair(g.shag) },
		...g.drape && { drape: g.drape.map((d) => ({
			...d,
			coat: dye(d.coat)
		})) }
	};
};
const SAME = {
	fur: .8,
	face: .68,
	hair: .75,
	skin: .45
};
const MIXED = .3;
function hybrid({ head, body, legs, tail }, mixed = 0) {
	const [gh, own, gl, gt] = [
		head,
		body,
		legs,
		tail
	].map((id) => BEASTS[id]);
	if (![
		gh,
		own,
		gl,
		gt
	].every(Boolean)) return null;
	if (head === body && legs === body && tail === body) return own;
	const gb = mixed ? steep(own, BEASTS[[
		head,
		legs,
		tail
	].find((id) => id !== body)].coat, mixed) : own;
	const Bb = BODY[gb.body], Bl = {
		...LEGS$1,
		...BODY[gl.body]
	}, Bh = BODY[gh.body];
	let size = gb.size || 1;
	const grow = (from, g) => (bulk(Bb) * size / (bulk(from) * (g.size || 1))) ** .55 * (g.size || 1) / size;
	const kl = body === legs ? 1 : grow(Bl, gl), kh = body === head ? 1 : grow(Bh, gh) ** .8;
	const lift = clearance(Bl) * kl - clearance(Bb), up = ([x, y, r]) => [
		x,
		y - lift,
		r
	];
	const tall = (-Bb.hip[1] + lift) / -Bl.hip[1];
	const B = {
		...Bb,
		hip: up(Bb.hip),
		mid: up(Bb.mid),
		chest: up(Bb.chest),
		leg: Bl.leg * kl,
		paw: Bl.paw,
		shin: Bl.shin,
		hock: at(Bl.hock, tall),
		seg: at(Bl.seg, tall),
		apart: Bb.apart ?? (Bl.apart && Math.min(Bl.apart, 15)),
		edge: Bl.edge,
		farTop: Bl.farTop,
		farTone: Bl.farTone,
		reach: Bl.reach,
		blunt: Bl.blunt,
		claws: Bl.claws
	};
	if (legs !== body) {
		B.hindX = Bb.hindX ?? LEGS$1.hindX;
		B.foreX = Bb.foreX ?? LEGS$1.foreX;
	}
	const D0 = HEAD[gh.head], D = kh === 1 ? { ...D0 } : resizeHead(D0, kh);
	D.at = [B.chest[0] + (D0.at[0] - Bh.chest[0]) * kh, B.chest[1] + (D0.at[1] - Bh.chest[1]) * kh];
	const lowest = Math.max(...[
		...D.shape,
		...D.trunk || [],
		...D.jaw.p.map(([x, y]) => [x, y + D.jaw.at[1]])
	].map(([, y, r = 0]) => y + r), gh.beard ? D.jaw.at[1] + 25 : 0);
	D.at[1] = Math.min(D.at[1], -4 - lowest);
	const highest = Math.min(...[
		D.shape,
		...(D.horns || []).flatMap((h) => [...h.tubes, ...h.farTubes || []]),
		...D.palm ? [...D.palm.near, ...D.palm.far].map(([, P]) => P) : [],
		...D.earShape || []
	].flat().map(([, y, r = 0]) => y - r));
	size *= Math.min(1, 250 / (-(D.at[1] + highest) * size));
	D.neck = [Math.min(B.chest[2] * .98, mean(D0.neck[0] * kh, HEAD[gb.head].neck[0])), D0.neck[1] * kh];
	const coat = gb.coat, lean = (c, how = "fur") => blend$1(c, coat, SAME[how]);
	const g = {
		head: gh.head,
		body: gb.body,
		legs: gl.body,
		name: head === body ? gb.name : `${gh.name} ${gb.name}`,
		size,
		coat,
		bodyData: B,
		headData: D,
		...take(gb, BODY_KEYS),
		...hung(gb, lift),
		...take(gh, HEAD_KEYS),
		legMark: gl.legMark,
		hindMark: gl.hindMark,
		ridgeCoat: gb.mane
	};
	if (legs !== body) g.pawCoat = lean(gl.legCoat || gl.coat);
	if (head !== body) {
		g.headCoat = lean(gh.coat);
		g.neck = lean(gh.neck || gh.coat);
		g.face = lean(gh.face || gh.coat, gh.face ? "face" : "fur");
		for (const k of [
			"mane",
			"crest",
			"beard"
		]) if (g[k]) g[k] = lean(g[k], "hair");
		if (D.skin) D.skin = [lean(D.skin[0], "skin"), D.skin[1]];
		if (D.comb) D.comb = {
			...D.comb,
			coat: lean(D.comb.coat)
		};
	}
	if (head !== body) g.neckFade = [
		1,
		.8,
		.6,
		.4,
		.2
	].map((t) => blend$1(g.neck, coat, t));
	g.legCoat = legs === body ? gb.legCoat : lean(gl.legCoat || gl.coat);
	g.tailGene = {
		body: gt.body,
		...take(gt, TAIL_KEYS),
		coat: tail === body ? coat : lean(gt.coat),
		tailCoat: tail === body ? gb.tailCoat : lean(gt.tailCoat || gt.coat),
		...gt.mane && { mane: tail === body ? gb.mane : lean(gt.mane, "hair") },
		tailScale: fitTail(gt, B, size, tail === body ? 1 : grow(BODY[gt.body], gt))
	};
	return g;
}
// ../prototype5/looks.js
Object.assign(RAMP, {
	moon: [
		"#1c2036",
		"#4a5678",
		"#8593b0",
		"#b9c6d6",
		"#e2eaee",
		"#ffffff"
	],
	mothball: [
		"#1d1c22",
		"#4d4a50",
		"#77736f",
		"#a19b8d",
		"#c6bfa9",
		"#e6dfc6"
	],
	flesh: [
		"#2a1420",
		"#5c2f3c",
		"#8f5058",
		"#b97872",
		"#d9a596",
		"#f2d2bf"
	],
	smoke: [
		"#2b3147",
		"#6c7790",
		"#9aa7bb",
		"#c2cedb",
		"#e0e8ee",
		"#ffffff"
	],
	ice: [
		"#16325c",
		"#2f6da6",
		"#5fa8d6",
		"#97d4ee",
		"#cdf1fb",
		"#ffffff"
	],
	rust: [
		"#1a0f14",
		"#3c2026",
		"#643434",
		"#8a5044",
		"#b07a5e",
		"#d8b08c"
	],
	ember: [
		"#2a0c14",
		"#6d1a1c",
		"#b5331f",
		"#e8622a",
		"#ffa23f",
		"#ffe08a"
	],
	soot: [
		"#07060c",
		"#131019",
		"#211c2a",
		"#342d3e",
		"#4e4557",
		"#766b7d"
	],
	void: [
		"#120c2c",
		"#2a1f5c",
		"#443790",
		"#6a5cc0",
		"#9d92e6",
		"#d6d0ff"
	],
	orange: [
		"#6a2408",
		"#b04a10",
		"#e87a1c",
		"#ff9c2e",
		"#ffc058",
		"#ffe6a0"
	],
	leaf: [
		"#12301c",
		"#235a2c",
		"#3f8a3a",
		"#68b54a",
		"#9ad868",
		"#d2f59a"
	],
	reekquill: [
		"#141a12",
		"#2b2f22",
		"#4f5a38",
		"#7f9a3a",
		"#9acb36",
		"#d6f56a"
	],
	night: [
		"#0d0914",
		"#1d1628",
		"#31253f",
		"#493a58",
		"#695877",
		"#968399"
	],
	calavera: [
		"#1a1420",
		"#5a4c5c",
		"#a39692",
		"#d8ccba",
		"#f3ead6",
		"#fffdf4"
	],
	marigold: [
		"#6e2408",
		"#b8480e",
		"#ea7c16",
		"#ffa526",
		"#ffc94e",
		"#ffe89a"
	],
	rose: [
		"#4a0c2c",
		"#8c1846",
		"#cc2f68",
		"#f0588c",
		"#ff8eb2",
		"#ffd0de"
	],
	stink: [
		"#1c3312",
		"#3b6418",
		"#699a22",
		"#9acb36",
		"#c8ec5e",
		"#efffaa"
	],
	stone: [
		"#1d1f26",
		"#454952",
		"#6d727b",
		"#959aa0",
		"#bcc0c1",
		"#e4e6e2"
	],
	devil: [
		"#08060c",
		"#15111b",
		"#241c2a",
		"#372a3a",
		"#54404f",
		"#80626e"
	],
	grand: [
		"#3a0f1e",
		"#7c1f2c",
		"#c23a2c",
		"#ec6d2c",
		"#ffab3d",
		"#ffe39a"
	],
	fox: [
		"#31507e",
		"#6f9ccf",
		"#a5cbec",
		"#d2e9f8",
		"#f0faff",
		"#ffffff"
	],
	scar: [
		"#1c1518",
		"#3f2f30",
		"#66504a",
		"#8d7365",
		"#b59a84",
		"#dcc6a8"
	],
	snowhog: [
		"#2b2733",
		"#6d6670",
		"#a69ea0",
		"#cfc8c2",
		"#ece7dc",
		"#ffffff"
	],
	dusk: [
		"#2a2348",
		"#4c4478",
		"#7a72a8",
		"#a8a2cc",
		"#d2cee8",
		"#f4f2ff"
	],
	darkbone: [
		"#2a2430",
		"#5d5158",
		"#94867c",
		"#c4b69c",
		"#e6dabd",
		"#fff8e0"
	]
});
const recoat = (g, coat) => ({
	...g,
	coat,
	neckFade: void 0,
	legCoat: g.legCoat && coat,
	neck: g.neck && coat,
	face: g.face && coat,
	headCoat: coat,
	pawCoat: coat,
	crest: g.crest && coat,
	beard: g.beard && coat,
	ridgeCoat: coat,
	skirt: g.skirt?.map(([P, , fur]) => [
		P,
		coat,
		fur
	]),
	drape: g.drape?.map((d) => ({
		...d,
		coat
	})),
	shag: g.shag?.map(([P, , fur]) => [
		P,
		coat,
		fur
	]),
	tailGene: {
		...g.tailGene || g,
		coat,
		tailCoat: coat
	}
});
const beam = (put, x, y, col) => put(Math.round(x), Math.round(y), col);
const loop = (n, f) => {
	for (let i = 0; i < n; i++) f(i);
};
const span = (D) => clampTo((Math.max(...D.shape.map((v) => v[0])) + 12) / 40, .7, 1.5);
const clampTo = (v, a, b) => Math.max(a, Math.min(b, v));
const chance$1 = (i) => {
	const v = Math.sin(i * 127.1) * 43758.5;
	return v - Math.floor(v);
};
const drift = ({ back, put, hex, tick }, n, cols, { rise = 34, from = 0, span = 1, wide = 6, big = 0 } = {}) => loop(n, (i) => {
	const [x, y, r] = back(Math.min(1, from + chance$1(i + 3) * span)), t = (tick * .035 + chance$1(i)) % 1, X = x + Math.sin(tick * .12 + i) * wide * t - t * 8, Y = y + r * .3 - t * rise;
	const col = hex(cols[Math.min(cols.length - 1, Math.floor(t * cols.length))]), s = Math.round((1 - t) * big) + (big ? 1 : 0);
	for (let a = 0; a <= s; a++) for (let c = 0; c <= s; c++) beam(put, X + a, Y + c, col);
});
const wolfish = ({ head, headData: D }) => {
	if (head !== "dog") return D;
	const { earShape, earTone, earPlanes, earGap, at, neck } = D, k = D.shape[0][0] / HEAD.dog.shape[0][0], back = (P) => P.map(([x, y]) => [x - 5 * k, y + k]);
	return {
		...resizeHead(HEAD.wolf, k * .95),
		ear: void 0,
		earShape: earShape.map(back),
		earTone,
		earPlanes: earPlanes.map(([t, P]) => [t, back(P)]),
		earGap,
		at,
		neck
	};
};
const reek = (out, poly, blank, P, tone) => {
	const [a, tip, b] = P, on = (v, u) => [v[0] + (tip[0] - v[0]) * u, v[1] + (tip[1] - v[1]) * u];
	out.stamp(poly(blank(), P, tone), "bone", { line: false });
	out.stamp(poly(blank(), [
		on(a, .42),
		tip,
		on(b, .42)
	], 3), "stink", { line: false });
};
const onHead = ({ h, zx, zy, put, g }, [ox, oy], r, colour) => {
	const step = .4 / (g.size || 1);
	for (let v = -r; v <= r; v += step) for (let u = -r; u <= r; u += step) {
		const c = colour(u, v);
		if (c) {
			const [x, y] = h([ox + u, oy + v]);
			put(Math.floor(zx(x)), Math.floor(zy(y)), c);
		}
	}
};
const plate = (poly, T, [x, y], [dx, dy], w, l, tone) => {
	const at = (a, d) => [x + a * w * dy + d * l * dx, y - a * w * dx + d * l * dy], P = (q, e) => [
		at(-q, 0),
		at(q, 0),
		at(q, .62 * e),
		at(q * .5, e),
		at(-q * .5, e),
		at(-q, .62 * e)
	];
	poly(T, P(1, 1), 1);
	poly(T, P(.84, .88), tone);
	poly(T, [
		at(-.7, .04),
		at(.7, .04),
		at(.55, .2),
		at(-.55, .2)
	], Math.min(5, tone + 1));
};
const topOf = (D) => Math.min(...D.shape.map((v) => v[1]));
const sizeOf = ({ head, headData: D }) => D.shape[0][0] / HEAD[head].shape[0][0];
const tusk = ({ out, tube, h, a3 }, P, k, far) => {
	out.rim = true;
	out.stamp(tube(P.map(([x, y, r]) => a3(h([x * k, y * k]), r * k)), {
		hatch: 0,
		add: far ? 0 : 2
	}), "bone", { far });
	out.rim = false;
};
const boarish = (g, k) => {
	const { at, neck, ear, earShape, earTone, earPlanes, earGap } = g.headData;
	return {
		...resizeHead({
			...HEAD.boar,
			planes: HEAD.boar.planes.map(([t, P]) => [Math.min(t, 4), P]),
			nose: [],
			tusks: void 0,
			tucked: 1,
			bare: 1,
			skin: ["flesh", [
				[3, [
					[29, -3],
					[34, -3],
					[36, 0],
					[36, 7],
					[33, 10],
					[29, 9]
				]],
				[4, [
					[31, -3],
					[34, -3],
					[36, 0],
					[33, 0]
				]],
				[1, [
					[33, 1],
					[34.6, 1],
					[34.6, 4],
					[33, 4]
				]]
			]]
		}, k),
		ear,
		earShape,
		earTone,
		earPlanes,
		earGap,
		at,
		neck
	};
};
const BOAR_TUSK = [
	[
		15,
		6,
		2.5
	],
	[
		19.5,
		10.5,
		2.5
	],
	[
		24.5,
		8,
		2.1
	],
	[
		26.5,
		0,
		1.5
	],
	[
		24.5,
		-8,
		.5
	]
];
const FAR_TUSK = BOAR_TUSK.map(([x, y, r]) => [
	x - 6,
	y - 4,
	r * .85
]);
const tusked = (g) => {
	const D = g.headData, k = sizeOf(g), near = D.tusks || [[
		[
			22,
			10,
			3.2
		],
		[
			30,
			17,
			3.1
		],
		[
			40,
			16,
			2.4
		],
		[
			47,
			8,
			.9
		]
	].map((v) => v.map((n) => n * k))];
	return {
		...D,
		tusks: near,
		farTusks: near.map((P) => P.map(([x, y, r]) => [
			x + 8 * k,
			y - 4 * k,
			r * .85
		]))
	};
};
const woolly = (g) => {
	const B = g.bodyData, dye = (c) => blend$1(c || g.coat, "muskox", .6), { hip: [hx, hy, hr], mid: [mx, my, mr], chest: [cx, cy, cr] } = B;
	const row = (d, n, len, tones) => ({
		line: [
			[hx - hr * .8, hy + hr * d],
			[hx + hr * .5, hy + hr * (d + .15)],
			[mx + 4, my + mr * (d + .1)],
			[cx + cr * .5, cy + cr * d]
		],
		n,
		len,
		w: 4.4,
		coat: "muskox",
		tones
	});
	return {
		...g,
		coat: dye(g.coat),
		headCoat: dye(g.headCoat),
		face: g.face && dye(g.face),
		neck: "muskox",
		neckMark: "shaggy",
		neckFade: void 0,
		beard: "muskox",
		mark: "mantled",
		legCoat: dye(g.legCoat),
		pawCoat: dye(g.pawCoat),
		bodyData: {
			...B,
			chest: [
				cx,
				cy - 2,
				cr * 1.1
			]
		},
		drape: g.drape || [row(.35, 19, 15, [
			1,
			1,
			2
		]), row(-.05, 17, 15, [
			2,
			2,
			1
		])]
	};
};
const BIG_MOUTH = {
	shape: [
		[-13, 6],
		[-14, -6],
		[-12, -15],
		[-7, -21],
		[0, -22],
		[5, -18],
		[8, -13],
		[12, -12],
		[15, -9],
		[14, -5],
		[19, -4],
		[26, -7],
		[33, -6],
		[38, -1],
		[39, 8],
		[35, 13],
		[26, 13],
		[16, 11],
		[9, 12],
		[5, 16],
		[-3, 18],
		[-10, 16]
	],
	planes: [
		[4, [
			[14, -5],
			[19, -4],
			[26, -7],
			[33, -6],
			[36, -3],
			[27, -3],
			[18, 0],
			[11, 0]
		]],
		[2, [
			[7, 7],
			[18, 7],
			[27, 11],
			[35, 13],
			[26, 13],
			[16, 11],
			[9, 12],
			[5, 14]
		]],
		[4, [
			[28, 1],
			[36, 0],
			[38.5, 7],
			[34, 11],
			[28, 10]
		]]
	],
	skin: ["gorillaFace", [
		[3, [
			[-13, 6],
			[-14, -6],
			[-12, -15],
			[-7, -21],
			[0, -22],
			[5, -18],
			[8, -13],
			[12, -12],
			[15, -9],
			[14, -4],
			[10, 0],
			[6, 7],
			[4, 15],
			[-3, 18],
			[-10, 16]
		]],
		[4, [
			[-11, -16],
			[-7, -21],
			[0, -22],
			[5, -18],
			[3, -17],
			[-3, -19],
			[-8, -16]
		]],
		[2, [
			[-13, 6],
			[-4, 7],
			[2, 10],
			[4, 15],
			[-3, 18],
			[-10, 16]
		]],
		[2, [
			[5, -10],
			[9, -12],
			[15, -9],
			[14, -4],
			[10, 0],
			[5, 1]
		]],
		[4, [
			[5, -11],
			[9, -13],
			[12, -12],
			[15, -9],
			[11, -9.5],
			[6, -8.5]
		]]
	]],
	headMark: [
		[1, [
			[22, 3],
			[23.4, 3],
			[23.4, 4.4],
			[22, 4.4]
		]],
		[1, [
			[26, 6],
			[27.4, 6],
			[27.4, 7.4],
			[26, 7.4]
		]],
		[1, [
			[31, 5],
			[32.4, 5],
			[32.4, 6.4],
			[31, 6.4]
		]]
	],
	nose: [
		[28, -6],
		[32, -5],
		[32, -3],
		[29, -3.5]
	],
	lip: [
		[38, 9],
		[33, 12],
		[26, 12],
		[17, 10],
		[11, 10]
	],
	fangs: [
		[
			33,
			6,
			4
		],
		[
			28,
			2,
			2
		],
		[
			25,
			3,
			3
		]
	],
	lipY: 11,
	gum: 14,
	tucked: 1,
	shut: 1,
	jaw: {
		at: [4, 12],
		rest: .16,
		tone: 2,
		p: [
			[-5, -2],
			[9, 0],
			[20, -1],
			[30, -2],
			[32, 1],
			[31, 8],
			[23, 11],
			[9, 10],
			[-3, 7]
		],
		teeth: [[
			28,
			8,
			4
		]]
	}
};
const horned = (g) => {
	const D = g.headData;
	if (D.horns?.length) return D;
	const X = D.shape.map((v) => v[0]), k = (Math.max(...X) - Math.min(...X)) / 42, { horns } = resizeHead({ horns: HEAD.buffalo.horns }, k), dy = topOf(D) + 15 * k, move = (L) => L.map((P) => P.map(([x, y, r]) => [
		x,
		y + dy,
		r
	]));
	return {
		...D,
		horns: horns.map((H) => ({
			...H,
			tubes: move(H.tubes),
			farTubes: move(H.farTubes)
		}))
	};
};
const treetops = (D) => {
	const s = span(D), top = topOf(D) + 2, side = (X, dir) => [
		[1, 32],
		[10, 37],
		[19, 42],
		[29, 43],
		[39, 34]
	].map(([x, y]) => [(X + x * dir) * s, top - y * s]);
	return {
		near: side(-4, -1),
		far: side(2, 1)
	};
};
const thinner = (D, base, top = base) => ({
	...D,
	neck: [D.neck[0] * base, D.neck[1] * top]
});
const ball = (x, y, r, n = 12) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * r]);
const gas = ({ px, back, hex, tick }, n, cols) => loop(n, (i) => {
	const t = (tick * .018 + i / n) % 1, [x, y] = back(chance$1(i + 5)), R = 7 + t * 13, X = Math.round(x - 6 - t * 12 + Math.sin(tick * .08 + i * 2) * 5), Y = Math.round(y + 16 - t * 46), c = hex(cols[Math.min(cols.length - 1, Math.floor(t * cols.length))]);
	for (let v = -R | 0; v <= R; v++) for (let u = -R | 0; u <= R; u++) {
		const q = Math.hypot(u, v * 1.15) / R, p = ((Y + v) * 400 + X + u) * 4;
		if (q > 1 || X + u < 2 || X + u > 397 || Y + v < 2 || Y + v > 296 + OY || px[p + 3]) continue;
		if ((X + u + Y + v) % 2 || q > .82 && (X + u) % 2 || t > .85 && (Y + v) % 2) continue;
		[px[p], px[p + 1], px[p + 2]] = c;
		px[p + 3] = 255;
	}
});
const LOOKS = {
	dogwolf: (g) => ({
		...recoat(g, "moon"),
		saddle: 1,
		headData: wolfish(g),
		get iris() {
			return this.flipped ? ["#ffcf4a", "#c98a1e"] : ["#7fd4ff", "#2f86d0"];
		},
		look: {
			body: ({ out, poly, blank, b, B }) => {
				const [x, y, r] = [
					B.mid[0] + 4,
					B.mid[1] - 1,
					B.mid[2]
				], n = Math.min(8, r * .62), P = [];
				loop(13, (i) => {
					const a = -1.9 + i / 12 * 3.8;
					P.push(b(x - 4 + Math.cos(a + Math.PI) * n, y - 1 + Math.sin(a + Math.PI) * n));
				});
				loop(13, (i) => {
					const a = 1.9 - i / 12 * 3.8;
					P.push(b(x - 4 + n * .55 + Math.cos(a + Math.PI) * n * .82, y - 1 + Math.sin(a + Math.PI) * n * .82));
				});
				out.stamp(poly(blank(), P, 5), "moon", { line: false });
			},
			paint: ({ back, put, hex, tick }) => loop(5, (i) => {
				const t = (tick * .05 + i * .2) % 1, [x, y] = back(.1 + chance$1(i + Math.floor(tick * .05 + i * .2) * 7) * .85), c = hex("#ffffff");
				if (t > .35) return;
				const s = t > .1 && t < .25 ? 2 : 1;
				loop(s * 2 + 1, (k) => {
					put(x + k - s, y + 5, c);
					put(x, y + 5 + k - s, c);
				});
			})
		}
	}),
	stink: (g) => ({
		...recoat(g, "skunk"),
		...g.bodyData?.quills && { bodyData: {
			...g.bodyData,
			quills: "reekquill"
		} },
		look: {
			behind: ({ out, poly, blank, back }) => loop(15, (i) => {
				const [x, y] = back(.02 + i * .058), n = 15 + 7 * Math.sin((i + 2) / 17 * Math.PI) + i % 3 * 3, l = 10 + i % 2 * 4;
				reek(out, poly, blank, [
					[x - 2, y + 6],
					[x - l, y - n],
					[x + 2, y + 5]
				], 4);
			}),
			over: ({ out, poly, blank, back }) => loop(13, (i) => {
				const [x, y, r] = back(.05 + i * .07), n = 9 + i % 3 * 3;
				reek(out, poly, blank, [
					[x - 1, y + r * .55],
					[x - 10, y - n + r * .4],
					[x + 2, y + r * .5]
				], 4 + i % 2);
			}),
			paint: (k) => {
				gas(k, 9, [
					"#c8ec5e",
					"#9acb36",
					"#699a22"
				]);
				drift(k, 40, [
					"#efffaa",
					"#c8ec5e",
					"#9acb36",
					"#699a22"
				], {
					rise: 46,
					from: 0,
					span: .9,
					wide: 10,
					big: 2
				});
			}
		}
	}),
	blur: (g) => ({
		...g,
		look: { paint: ({ px, hex, tick }) => {
			const H = px.length / 4 / 400, own = px.slice(), inks = [hex("#bfe9ff"), hex("#6fb6e8")];
			for (const [k, dx] of [[1, 34], [0, 18]]) for (let y = 0; y < H; y++) for (let x = 0; x < 400 - dx; x++) {
				const i = (y * 400 + x) * 4;
				if (!own[(y * 400 + x + dx) * 4 + 3] || own[i + 3] || px[i + 3] && !k || (x + y * 2 + tick) % (k ? 4 : 3) === 0 || k && y % 2) continue;
				const c = inks[k];
				px[i] = c[0];
				px[i + 1] = c[1];
				px[i + 2] = c[2];
				px[i + 3] = k ? 130 : 190;
			}
			loop(9, (n) => {
				const y = 296 + OY - 115 + Math.floor(chance$1(n) * 104), x = 172 + OX - 38 - (tick * 9 + chance$1(n + 9) * 120) % 78, len = 14 + chance$1(n + 4) * 22;
				loop(Math.floor(len), (q) => {
					const i = (y * 400 + Math.floor(x + q)) * 4;
					if (px[i + 3]) return;
					px[i] = 235;
					px[i + 1] = 248;
					px[i + 2] = 255;
					px[i + 3] = 210;
				});
			});
		} }
	}),
	undying: (g) => ({
		...recoat(g, "night"),
		mark: null,
		neckMark: null,
		legMark: null,
		hindMark: null,
		iris: ["#ffe89a", "#ffa526"],
		look: {
			body: ({ out, poly, blank, tube, B, b, a3, back }) => {
				const [mx, my, mr] = B.mid, R = mr * .62, P = [];
				loop(12, (i) => {
					const a = i / 12 * Math.PI * 2, w = R * (1 + .16 * Math.sin(i * 2.7));
					P.push(b(mx - 1 + Math.cos(a) * w * 1.25, my + 1 + Math.sin(a) * w));
				});
				out.stamp(poly(blank(), P, 1), "flesh", { line: false });
				loop(4, (i) => {
					const x = mx - R * .9 + i * R * .6;
					out.stamp(tube([
						a3(b(x + 1.5, my - R * .75), 1.5),
						a3(b(x - 1.5, my + 1), 1.7),
						a3(b(x + 1, my + R * .8), 1.2)
					], {
						hatch: 0,
						add: 1
					}), "calavera", { line: false });
				});
				loop(12, (i) => {
					const [x, y] = back(.04 + i * .078);
					out.stamp(poly(blank(), [
						[x - 1.7, y + 1.4],
						[x + 1.3, y + 1],
						[x + 1.5, y + 4.4],
						[x - 1.5, y + 4.8]
					], 4), "calavera", { line: false });
				});
			},
			limb: ({ out, tube, poly, blank, a3 }, { top, bend, low, far }) => {
				const mid = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
				for (const [p, q] of [[mid(top, bend, .3), mid(top, bend, .86)], [mid(bend, low, .16), mid(bend, low, .92)]]) {
					out.stamp(tube([a3(p, 1.2), a3(q, 1)], {
						hatch: 0,
						add: 2
					}), "calavera", {
						line: false,
						far: far ? 2 : 0
					});
					for (const [x, y] of [p, q]) out.stamp(poly(blank(), ball(x, y, 1.9, 8), 4), "calavera", {
						line: false,
						far: far ? 2 : 0
					});
				}
			},
			head: ({ out, poly, blank, h, D, g }) => {
				const [ex, ey] = D.eye, s = 1 / (g.size || 1), mass = D.shape.reduce((a, v) => [a[0] + v[0] / D.shape.length, a[1] + v[1] / D.shape.length], [0, 0]), stamp = (P, t, ramp) => out.stamp(poly(blank(), P.map(h), t), ramp, { line: false });
				stamp(D.shape.map(([x, y]) => [mass[0] + (x - mass[0]) * .86 + 1, mass[1] + (y - mass[1]) * .84]), 4, "calavera");
				loop(9, (i) => {
					const a = i / 9 * Math.PI * 2;
					stamp(ball(ex + Math.cos(a) * 4.7, ey + Math.sin(a) * 4.7, 1.9, 8), i % 2 ? 3 : 2, i % 2 ? "marigold" : "rose");
				});
				stamp(ball(ex, ey, 4.4), 0, "calavera");
				const [fx, fy] = D.lip[0], back = D.lip.at(-1);
				stamp([
					[fx, fy - 1.2 * s],
					[back[0] - 3, back[1] - 1.4 * s],
					[back[0] - 3, back[1] - .2 * s],
					[fx, fy]
				], 0, "calavera");
				loop(5, (i) => {
					const u = (i + .6) / 5, x = fx + (back[0] - 2 - fx) * u, y = fy + (back[1] - fy) * u - .8;
					stamp([
						[x - .5 * s, y - 2.4 * s],
						[x + .6 * s, y - 2.4 * s],
						[x + .6 * s, y + 2.2 * s],
						[x - .5 * s, y + 2.2 * s]
					], 0, "calavera");
				});
				loop(3, (i) => stamp(ball(ex - 6.6 - i * .4, ey + 4 + i * 3, .9, 6), 2, [
					"rose",
					"marigold",
					"rose"
				][i]));
				const top = Math.min(...D.shape.map((v) => v[1]));
				for (const [x, y, r, ramp] of [
					[
						-9,
						top + 5,
						4,
						"rose"
					],
					[
						-3.5,
						top + .6,
						4.6,
						"marigold"
					],
					[
						3,
						top + 1,
						3.4,
						"rose"
					]
				]) {
					loop(7, (i) => {
						const a = i / 7 * Math.PI * 2 + x;
						stamp(ball(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .46, 7), 2 + i % 3, ramp);
					});
					stamp(ball(x, y, r * .34, 6), 1, ramp);
				}
			},
			paint: (k) => {
				const { put, hex, zx, zy, back, tick } = k;
				loop(5, (i) => {
					const t = (tick * .016 + chance$1(i + 2)) % 1, [x, y] = back(.2 + chance$1(i) * .8), c = hex(i % 2 ? "#ffa526" : "#f0588c"), X = zx(x) - t * 26 + Math.sin(tick * .1 + i * 2) * 5, Y = zy(y) - 14 + t * 60;
					if (Y > 296 + OY - 2) return;
					put(X, Y, c);
					put(X + 1, Y, c);
					if (tick % 10 < 5) put(X, Y + 1, c);
					else put(X + 1, Y - 1, c);
				});
			}
		}
	}),
	phantom: (g) => ({
		...recoat(g, "void"),
		mark: null,
		neckMark: null,
		legMark: null,
		hindMark: null,
		headData: g.head === "zebra" ? {
			...g.headData,
			tucked: 1,
			shut: 3.4
		} : g.headData,
		iris: ["#ffffff", "#9ff6ff"],
		tailGene: {
			...recoat(g, "void").tailGene,
			tailMark: null
		},
		mane: g.mane && "void",
		look: {
			head: ({ h, tooth, D, g: { head } }) => {
				if (head === "zebra") for (const [dx, n] of [[0, 8], [-4.5, 6]]) tooth(h, D.fangs[0][0] + dx, D.lipY - 1, n, 3);
			},
			paint: ({ px, h, D, hex, tick, solid, zx, zy, g: { size = 1 } }) => {
				const H = px.length / 4 / 400, a = hex("#c9f6ff"), c = hex("#6fc4ec"), [fx, fy] = h([5, 0]), [X, Y] = [zx(fx), zy(fy)], R = (Math.max(...D.shape.map((v) => v[0])) + 13) / 2 * size + 3;
				for (let y = 0; y < H; y++) for (let x = 0; x < 400; x++) {
					const i = (y * 400 + x) * 4;
					if (!px[i + 3] || !solid(x, y) || !solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y + 1) || !solid(x, y - 1) || Math.hypot(x - X, y - Y) < R || px[i] + px[i + 1] + px[i + 2] > 640 || px[i] + px[i + 1] + px[i + 2] < 150) continue;
					if ((x - OX + (y - OY) * .35 + Math.sin((y - OY) * .2) * 3) / 19 % 1 > .15) continue;
					const q = Math.sin(x * .05 - tick * .12) > .35 ? a : c;
					px[i] = q[0];
					px[i + 1] = q[1];
					px[i + 2] = q[2];
				}
			}
		}
	}),
	zen: (g) => ({
		...g,
		headData: {
			...thinner(g.headData, .74, .7),
			eyeMap: "sleepy"
		},
		iris: ["#3a2620", "#1c1218"],
		look: { head: ({ out, tube, poly, blank, h, D }) => {
			const high = Math.min(...D.shape.map((v) => v[1])), top = D.shape.filter((v) => v[1] < high + 3), [x, y] = [top.reduce((a, v) => a + v[0], 0) / top.length + 1, high + 1];
			const [X, Y] = h([x, y]);
			out.stamp(tube([[
				X,
				Y - 6,
				7.4
			], [
				X + .2,
				Y - 6,
				7.4
			]], { hatch: 0 }), "orange");
			out.stamp(poly(blank(), [
				[X + 1, Y - 12],
				[X + 5, Y - 16],
				[X + 10, Y - 15],
				[X + 6, Y - 12]
			], 3), "leaf");
			out.stamp(poly(blank(), [
				[X - 1, Y - 15],
				[X + 1, Y - 15],
				[X + 1, Y - 12],
				[X - 1, Y - 12]
			], 1), "rust", { line: false });
		} }
	}),
	fortress: (g) => ({
		...recoat(g, "armadillo"),
		mark: null,
		neckMark: null,
		legMark: null,
		hindMark: null,
		drape: void 0,
		skirt: void 0,
		shag: void 0,
		tufts: void 0,
		crest: void 0,
		look: {
			body: ({ out, poly, blank, back }) => {
				const T = blank(), w = Math.hypot(back(1)[0] - back(0)[0], back(1)[1] - back(0)[1]) / 8 * .58;
				for (let row = 4; row >= 0; row--) loop(10, (i) => {
					const [x, y, r] = back(Math.max(0, Math.min(1, (i - row % 2 * .5) / 8)));
					plate(poly, T, [x, y + r * (row * .39 - .04)], [0, 1], w, r * .56, [
						4,
						3,
						3,
						2,
						1
					][row]);
				});
				out.stamp(T, "armadillo");
			},
			limb: ({ out, poly, blank, B }, { top, bend, low, far, front }) => {
				const T = blank(), wide = (front ? 8.5 : 11) * B.leg ** .5, knee = (front ? 5 : 6.6) * B.leg, ankle = 3.3 * B.leg * (B.shin ?? 1), whole = [[
					top,
					bend,
					wide,
					knee
				], [
					bend,
					low,
					knee,
					ankle
				]];
				for (const [p, q, r0, r1] of whole.reverse()) {
					const m = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / m, uy = (q[1] - p[1]) / m, n = Math.max(2, Math.round(m / 7));
					for (let i = n - 1; i >= (p === top ? -1 : 0); i--) {
						const u = i / n, r = r0 + (r1 - r0) * Math.max(0, u) - (i < 0 ? r0 * .2 : 0);
						loop(3, (c) => {
							const v = [
								-.62,
								0,
								.62
							][c];
							plate(poly, T, [p[0] + ux * m * u - uy * r * v, p[1] + uy * m * u + ux * r * v], [ux, uy], r * .34, m / n * 1.5, ux * v * 1 + v * -uy < -.2 ? 4 : c === 1 ? 3 : 2);
						});
					}
				}
				out.stamp(T, "armadillo", {
					far: far ? 2 : 0,
					line: false
				});
			},
			nape: ({ out, poly, blank, b, h, B, D }) => {
				const [cx, cy, cr] = B.chest, N = b(cx + 4, cy - 5), A = h([-6, 2]), m = Math.hypot(A[0] - N[0], A[1] - N[1]) || 1, ux = (A[0] - N[0]) / m, uy = (A[1] - N[1]) / m, T = blank(), rows = Math.max(3, Math.round(m / 7));
				for (let i = -Math.ceil(D.neck[0] * .8 / (m / rows)); i <= rows; i++) {
					const u = i / rows, near = Math.max(0, u), r = (D.neck[0] * (1 - near) + D.neck[1] * near) * (u < 0 ? Math.sqrt(Math.max(.1, 1 - (u * m / D.neck[0]) ** 2)) : 1), x = N[0] + ux * m * u, y = N[1] + uy * m * u;
					loop(5, (q) => {
						const v = -.86 + (q + Math.abs(i) % 2 * .5) * .4;
						if (v > .95) return;
						plate(poly, T, [x - uy * r * v + ux * 6, y + ux * r * v + uy * 6], [-ux, -uy], r * .24, 11, [
							4,
							4,
							3,
							2,
							1
						][q]);
					});
				}
				out.stamp(T, "armadillo", { line: false });
			},
			head: ({ out, poly, blank, tube, h, a3, D, p }) => {
				const s = span(D), fx = D.lip[0][0], fy = D.lipY, top = Math.min(...D.shape.map((v) => v[1])), floor = ([x, y], r) => [
					x,
					Math.min(y, 294 - r),
					r
				];
				if (!D.tusks) {
					const tusk = (dx, far) => out.stamp(tube([
						[
							fx - 9 * s + dx,
							fy - 1,
							3.4 * s
						],
						[
							fx - 4 * s + dx,
							fy + 11 * s,
							3.4 * s
						],
						[
							fx + 7 * s + dx,
							fy + 15 * s,
							2.8 * s
						],
						[
							fx + 17 * s + dx,
							fy + 8 * s,
							1.9 * s
						],
						[
							fx + 19 * s + dx,
							fy - 2 * s,
							.7
						]
					].map(([x, y, r]) => floor(h([x, y]), r)), {
						hatch: 0,
						add: far ? 0 : 2
					}), "bone", { far });
					out.rim = true;
					tusk(6 * s, 1);
					out.rim = false;
					const up = p.jaw > .2 ? 1 : 0;
					out.stamp(tube([
						[
							fx - 4 * s,
							fy - 5 * s,
							5.4 * s
						],
						[
							fx + 4 * s,
							fy,
							5 * s
						],
						[
							fx + (9 + 5 * up) * s,
							fy + (13 - 11 * up) * s,
							4.2 * s
						],
						[
							fx + (8 + 14 * up) * s,
							fy + (26 - 30 * up) * s,
							3.4 * s
						],
						[
							fx + (14 + 14 * up) * s,
							fy + (36 - 50 * up) * s,
							2.6 * s
						]
					].map(([x, y, r]) => floor(h([x, y]), r)), {
						hatch: 0,
						mark: (x, y, v, t) => t * 11 % 1 < .24 ? 1 : v
					}), "armadillo");
					out.rim = true;
					tusk(0, 0);
					out.rim = false;
				}
				const [ex, ey] = D.eye;
				out.stamp(poly(blank(), [
					[-11, top + 7],
					[-6, top + 1],
					[2, top - 1],
					[ex + 5, ey - 7],
					[ex + 4, ey - 4],
					[ex - 5, ey - 3],
					[-9, top + 12]
				].map(h), 4), "armadillo");
			}
		}
	}),
	ghost: (g) => ({
		...recoat(g, "smoke"),
		mark: "smudges",
		neckMark: "smudges",
		legMark: "smudges",
		hindMark: "smudges",
		iris: ["#d8fbff", "#58c4f0"],
		headData: {
			...thinner(g.headData, .84, .78),
			tusks: void 0,
			farTusks: void 0,
			underLip: 1
		},
		look: {
			head: ({ out, tube, h, a3, D }) => {
				const s = span(D), x = D.fangs[0][0] - 2 * s, y = D.lipY - 2, saber = (dx, dy, w, far) => {
					out.rim = true;
					out.stamp(tube([
						[
							x + dx,
							y + dy,
							2.9 * w
						],
						[
							x + dx + 1,
							y + dy + 10 * s,
							2.7 * w
						],
						[
							x + dx - 1,
							y + dy + 19 * s,
							1.9 * w
						],
						[
							x + dx - 5 * s,
							y + dy + 27 * s,
							.5
						]
					].map(([X, Y, r]) => {
						const q = h([X, Y]);
						return [
							q[0],
							Math.min(q[1], 294),
							r
						];
					}), {
						hatch: 0,
						add: far ? 0 : 1
					}), "ice", { far });
					out.rim = false;
				};
				saber(5.5 * s, -1, .8, 1);
				saber(0, 0, 1, 0);
				out.stamp(tube([a3(h([x - 4 * s, y - 1]), 2.6 * s), a3(h([x + 8 * s, y - 2.4]), 2.6 * s)], {
					hatch: 0,
					add: 1
				}), "smoke", { line: false });
			},
			paint: (k) => {
				const { px, tick } = k, H = px.length / 4 / 400;
				for (let y = Math.max(0, 296 + OY - 44); y < H; y++) for (let x = 0; x < 400; x++) {
					const i = (y * 400 + x) * 4;
					if (px[i + 3]) px[i + 3] = Math.max(90, 255 - (y - 296 - OY + 44) * 5) * ((x + y * 2 + (tick >> 1)) % 5 ? 1 : .6);
				}
				drift(k, 16, [
					"#ffffff",
					"#cfe0ec",
					"#9fb6cc"
				], {
					rise: 26,
					wide: 10,
					big: 1
				});
			}
		}
	}),
	bone: (g) => ({
		...g,
		iris: ["#ff3b2e", "#a30f14"],
		look: {
			body: ({ out, tube, B, b, a3, poly, blank, back }) => {
				const [cx, cy, cr] = B.chest;
				loop(3, (i) => out.stamp(tube([
					a3(b(cx - 6 + i * 6, cy - cr * .75), 2.6),
					a3(b(cx - 9 + i * 6, cy - cr * .1), 2.8),
					a3(b(cx - 6 + i * 6, cy + cr * .45), 1.4)
				], {
					hatch: 0,
					add: 1
				}), "darkbone"));
				loop(6, (i) => {
					const [x, y] = back(.1 + i * .15);
					out.stamp(poly(blank(), [
						[x - 3, y + 3],
						[x - 1, y - 6],
						[x + 3, y + 3]
					], 4), "darkbone");
				});
			},
			head: ({ out, poly, blank, j, h, D, tooth }) => {
				const J = D.jaw, P = J.p.map(([x, y]) => [x * 1.08, y < 1 ? y : y * 1.35 + 1]);
				out.stamp(poly(blank(), P.map(j), 4), "darkbone");
				loop(4, (i) => out.stamp(poly(blank(), [
					[2 + i * 4, 1],
					[3 + i * 4, 1],
					[3 + i * 4, 5],
					[2 + i * 4, 5]
				].map(j), 1), "darkbone", { line: false }));
				loop(3, (i) => tooth(j, J.teeth[0][0] - i * 5, 0, -7 + i * 1.5, 3.2));
				const [ex, ey] = D.eye;
				out.stamp(poly(blank(), [
					[ex - 7, ey - 3],
					[ex - 2, ey - 6],
					[ex + 7, ey - 3],
					[ex + 9, ey - 1],
					[ex, ey - 2]
				].map(h), 4), "darkbone");
			},
			paint: (k) => {
				const [K, R, O] = [
					"#120d1c",
					"#ff3b2e",
					"#ffd05a"
				].map(k.hex);
				onHead(k, k.D.eye, 4.4, (u, v) => {
					const d = u * u / 17 + v * v / 8;
					return d > 1 ? null : d > .62 || v < -1.2 - u * .25 ? K : d > .16 ? R : O;
				});
			}
		}
	}),
	minotaur: (g) => ({
		...g,
		neckMark: g.mark || g.neckMark,
		iris: ["#ffb02e", "#e0431c"],
		headData: {
			...g.headData,
			horns: void 0,
			palm: void 0,
			tips: {
				near: [[19, topOf(g.headData) - 25]],
				far: [[26, topOf(g.headData) - 26]]
			}
		},
		look: { head: ({ out, poly, blank, tube, h, a3, D }) => {
			const top = Math.min(...D.shape.map((v) => v[1]));
			for (const [dx, dy, far] of [[
				7,
				-1,
				1
			], [
				0,
				0,
				0
			]]) out.stamp(tube([
				a3(h([-3 + dx, top + 4 + dy]), 5),
				a3(h([-9 + dx, top - 6 + dy]), 4.6),
				a3(h([-4 + dx, top - 20 + dy]), 3.8),
				a3(h([9 + dx, top - 27 + dy]), 2.4),
				a3(h([19 + dx, top - 25 + dy]), .8)
			], { hatch: 0 }), "horn", { far });
			const nose = D.nose.length ? D.nose[Math.floor(D.nose.length / 2)] : D.lip[0], T = blank();
			loop(22, (i) => {
				const a = i / 22 * Math.PI * 2;
				poly(T, [
					[-.7, -.7],
					[.9, -.7],
					[.9, .9],
					[-.7, .9]
				].map(([u, v]) => {
					const [X, Y] = h([nose[0] - 1.5, nose[1] + 5]);
					return [X + Math.cos(a) * 3.4 + u, Y + Math.sin(a) * 3.8 + v];
				}), 4);
			});
			out.stamp(T, "orange", { line: false });
		} }
	}),
	reaper: (g) => ({
		...recoat(g, "soot"),
		skirt: void 0,
		drape: void 0,
		mark: null,
		neckMark: null,
		legMark: null,
		hindMark: null,
		iris: ["#f4f0ff", "#b9a8ff"],
		look: {
			behind: ({ out, poly, blank, back }) => loop(14, (i) => {
				const [x, y, r] = back(.03 + i * .068);
				out.stamp(poly(blank(), [
					[x - 5, y + r],
					[x - 11 - i % 3 * 3, y + r * 2.1 + i * 7 % 6],
					[x + 6, y + r]
				], 1), "soot", { line: false });
			}),
			limb: ({ out, tube }, { foot: [x, y], far, front }) => {
				if (!front) return;
				const up = y < 290;
				loop(3, (q) => {
					const i = 2 - q, P = up ? [
						[
							2,
							-7 + i * 4,
							2.6
						],
						[
							15,
							-13 + i * 5,
							2.6
						],
						[
							28,
							-8 + i * 6,
							1.9
						],
						[
							35,
							5 + i * 6,
							.5
						]
					] : [
						[
							1 + i * 4,
							-5,
							2.6
						],
						[
							10 + i * 5,
							-13 - i,
							2.6
						],
						[
							21 + i * 6,
							-11 - i,
							1.9
						],
						[
							28 + i * 6,
							-1,
							.5
						]
					];
					out.stamp(tube(P.map(([a, b, r]) => [
						x + a,
						Math.min(y + b, 295),
						r
					]), {
						hatch: 0,
						add: 1
					}), "bone", { far });
				});
				out.stamp(tube([[
					x - 1,
					y - 6,
					4.6
				], [
					x + 6 + (up ? 0 : 6),
					y - 5,
					3.8
				]], { fur: 1.6 }), "soot", {
					far,
					line: false
				});
			},
			paint: (k) => drift(k, 12, [
				"#4e4557",
				"#342d3e",
				"#211c2a"
			], {
				rise: 22,
				wide: 8,
				big: 1
			})
		}
	}),
	evergreen: (g) => ({
		...g,
		crest: void 0,
		headData: {
			...g.headData,
			horns: void 0,
			palm: void 0,
			tips: treetops(g.headData)
		},
		iris: ["#b8f07a", "#4f9a3a"],
		look: {
			body: ({ out, poly, blank, back }) => loop(7, (q) => {
				const i = q * 3 % 7, [x, y] = back(.04 + i * .15), r = 6.5 + i * 5 % 4, T = blank();
				for (const [dx, dy, k, t] of [
					[
						-r * .8,
						1,
						.75,
						2
					],
					[
						r * .8,
						1.5,
						.7,
						2
					],
					[
						0,
						-r * .4,
						1,
						3
					],
					[
						-r * .25,
						-r * .8,
						.55,
						4
					],
					[
						r * .4,
						-r * .2,
						.4,
						4
					]
				]) poly(T, ball(x + dx, y + dy, r * k, 9), t);
				loop(5, (n) => poly(T, ball(x + (chance$1(n + i * 5) - .5) * r * 2, y + 1 - chance$1(n * 3 + i) * r, 1, 5), n % 2 ? 1 : 5));
				out.stamp(T, "leaf");
			}),
			head: ({ out, tube, poly, blank, h, D, tick }) => {
				const top = topOf(D), s = span(D), sway = Math.sin(tick * .12) * 1.4, at = (x, y) => h([x * s + sway * y / 40, top + 2 - y * s]);
				for (const [dir, far] of [[1, 1], [-1, 0]]) {
					const X = far ? 2 : -4, tips = [], limb = (P) => {
						out.stamp(tube(P.map(([x, y, r]) => [...at(X + x * dir, y), r]), { hatch: .2 }), "rust", { far });
						tips.push(P.at(-1));
					};
					limb([
						[
							0,
							0,
							3.6
						],
						[
							5,
							10,
							3.2
						],
						[
							15,
							19,
							2.6
						],
						[
							27,
							25,
							2
						],
						[
							39,
							34,
							1.2
						]
					]);
					for (const [x, y, a, b] of [
						[
							4,
							9,
							-3,
							18
						],
						[
							9,
							14,
							1,
							23
						],
						[
							17,
							20,
							2,
							22
						],
						[
							27,
							25,
							2,
							18
						]
					]) {
						limb([
							[
								x,
								y,
								2
							],
							[
								x + a * .3,
								y + b * .5,
								1.7
							],
							[
								x + a,
								y + b,
								1
							]
						]);
						limb([[
							x + a * .3,
							y + b * .5,
							1.5
						], [
							x + a * .3 + 5,
							y + b * .72,
							.9
						]]);
					}
					limb([
						[
							24,
							24,
							1.6
						],
						[
							32,
							22,
							1.3
						],
						[
							38,
							20,
							.9
						]
					]);
					tips.forEach(([x, y], i) => {
						const [cx, cy] = at(X + x * dir, y + 1), r = 3.4 + i * 7 % 3 * .7, T = blank();
						poly(T, ball(cx - r * .7, cy + 1, r * .8, 8), 2);
						poly(T, ball(cx + r * .7, cy + 1, r * .8, 8), 2);
						poly(T, ball(cx, cy - r * .3, r, 9), 3);
						poly(T, ball(cx - r * .2, cy - r * .7, r * .5, 7), 4);
						out.stamp(T, "leaf", { far });
					});
				}
			},
			paint: (k) => loop(6, (i) => {
				const t = (k.tick * .02 + chance$1(i)) % 1, [x, y] = k.h([-24 + chance$1(i + 5) * 50, -34]), c = k.hex(i % 2 ? "#9ad868" : "#d2f59a");
				k.put(k.zx(x) + Math.sin(k.tick * .15 + i) * 5, k.zy(y) + t * 90, c);
				k.put(k.zx(x) + Math.sin(k.tick * .15 + i) * 5 + 1, k.zy(y) + t * 90, c);
			})
		}
	}),
	juggernaut: (g) => ({
		...recoat(g, "stone"),
		headData: tusked(g),
		iris: ["#ffd05a", "#e8842a"],
		look: {
			body: ({ out, blank, B, b, spline, poly }) => {
				const { mid: [mx, my, mr], chest: [cx, cy, cr], hip: [hx, hy, hr] } = B;
				for (const P of [
					[
						[hx - 2, hy - hr * .7],
						[hx + 5, hy - hr * .1],
						[hx + 1, hy + hr * .5]
					],
					[
						[mx - 6, my - mr * .8],
						[mx + 1, my - mr * .3],
						[mx - 4, my + mr * .1],
						[mx + 3, my + mr * .7]
					],
					[[mx + 1, my - mr * .3], [mx + 11, my - mr * .2]],
					[
						[cx - 6, cy - cr * .8],
						[cx - 1, cy - cr * .2],
						[cx - 8, cy + cr * .3]
					],
					[[cx - 1, cy - cr * .2], [cx + 8, cy + cr * .1]]
				]) {
					const T = blank();
					spline(P.map((v) => [...v, 1]), 20).forEach(([x, y]) => {
						const [X, Y] = b(x, y);
						poly(T, [
							[X - .9, Y - .9],
							[X + .9, Y - .9],
							[X + .9, Y + .9],
							[X - .9, Y + .9]
						], 4);
					});
					out.stamp(T, "ember", { line: false });
				}
			},
			head: ({ out, tube, h, a3, D }) => {
				if ((D.horns || []).length) return;
				const top = topOf(D), k = -top / 22, P = [
					[
						10,
						11,
						7
					],
					[
						16,
						4,
						5.8
					],
					[
						22,
						-6,
						4.2
					],
					[
						24,
						-17,
						2.7
					],
					[
						21,
						-29,
						.8
					]
				].map(([x, y, r]) => a3(h([x * k, top + y * k]), r * k));
				out.stamp(tube(P, {
					hatch: 0,
					mark: (x, y, v, t) => t > .12 && t < .8 && t * 9 % 1 < .2 ? Math.max(1, v - 1) : v
				}), "horn");
				out.stamp(tube([a3(h([7 * k, top + 11.5 * k]), 6 * k), a3(h([12.5 * k, top + 12 * k]), 5 * k)], { hatch: 0 }), "stone", { line: false });
			},
			paint: (k) => drift(k, 8, [
				"#e4e6e2",
				"#959aa0",
				"#6d727b"
			], {
				rise: -26,
				wide: 4,
				big: 1
			})
		}
	}),
	devil: (g) => ({
		...recoat(g, "devil"),
		iris: ["#ff3a2a", "#b0121a"],
		headData: {
			...g.headData,
			horns: void 0
		},
		look: {
			head: ({ out, tube, h, a3, D }) => {
				const top = Math.min(...D.shape.map((v) => v[1]));
				for (const [dx, far] of [[6, 1], [0, 0]]) {
					const P = [
						[
							-3,
							top + 4,
							4.2
						],
						[
							-8,
							top - 9,
							3.8
						],
						[
							-18,
							top - 20,
							3
						],
						[
							-27,
							top - 34,
							2.1
						],
						[
							-24,
							top - 47,
							.8
						]
					].map(([x, y, r]) => a3(h([x + dx, y]), r));
					out.stamp(tube(P, { hatch: 0 }), "soot", { far });
					out.stamp(tube(P.slice(3), {
						hatch: 0,
						add: 1
					}), "ember", {
						far,
						line: false
					});
				}
			},
			paint: (k) => {
				const { h, D, put, hex, zx, zy, tick } = k, top = Math.min(...D.shape.map((v) => v[1]));
				loop(20, (i) => {
					const t = (tick * .03 + chance$1(i)) % 1, [x, y] = h([-25 + i % 2 * 6, top - 44]), c = hex([
						"#ffa23f",
						"#b5331f",
						"#4e4557",
						"#342d3e"
					][Math.floor(t * 4)]), X = zx(x) + Math.sin(tick * .1 + i) * 7 * t - t * 10, Y = zy(y) - t * 26;
					loop(4, (q) => put(X + q % 2, Y + (q >> 1), c));
				});
				const [ex, ey] = h(D.eye);
				if (tick % 18 < 12) loop(5, (i) => put(zx(ex) - 3 - i * 2, zy(ey) - 1 - (i >> 1), hex("#ff3a2a")));
			}
		}
	}),
	ego: (g) => ({
		...g,
		crest: void 0,
		mane: void 0,
		neck: g.neck || g.headCoat,
		look: {
			nape: ({ out, poly, blank, h, D, tick }) => {
				const k = Math.max(1, -Math.min(...D.shape.map((v) => v[1])) / 12), wave = tick * .02, back = blank(), ring = (R, n, tone, depth) => {
					const P = [];
					loop(n * 2, (i) => {
						const a = i / n * Math.PI, r = (i % 2 ? R - depth : R * (1 + .07 * Math.sin(i * 2.1 + wave * 6))) * k;
						P.push(h([-11 + Math.cos(a) * r, 1 + Math.sin(a) * r]));
					});
					poly(back, P, tone);
				};
				for (const [R, n, t, d] of [
					[
						30,
						16,
						1,
						6
					],
					[
						26,
						14,
						2,
						5
					],
					[
						21,
						12,
						3,
						5
					],
					[
						16,
						10,
						4,
						4
					]
				]) ring(R, n, t, d);
				out.stamp(back, "grand");
			},
			head: ({ out, poly, blank, h, D }) => {
				const top = Math.min(...D.shape.map((v) => v[1]));
				out.stamp(poly(blank(), [
					[-7, top - 1],
					[-9, top - 10],
					[-4, top - 6],
					[-1, top - 12],
					[2, top - 6],
					[7, top - 10],
					[5, top - 1]
				].map(h), 4), "orange");
			},
			paint: ({ h, D, put, hex, zx, zy, tick }) => {
				const [x, y] = h([-1, Math.min(...D.shape.map((v) => v[1])) - 13]), c = hex("#ffffff"), s = tick % 24 < 5 ? 2 : 0;
				loop(s * 2 + 1, (i) => {
					if (s) {
						put(zx(x) + i - s, zy(y), c);
						put(zx(x), zy(y) + i - s, c);
					}
				});
			}
		}
	}),
	headbanger: (g) => ({
		...woolly(g),
		iris: ["#fff2a0", "#e8b52e"],
		look: {
			head: ({ out, poly, blank, h, D }) => {
				const top = Math.min(...D.shape.map((v) => v[1]));
				out.stamp(poly(blank(), [
					[-8, top + 5],
					[-5, top - 5],
					[6, top - 6],
					[12, top + 1],
					[10, top + 8],
					[0, top + 6]
				].map(h), 4), "horn");
				for (const P of [[
					[-2, top - 5],
					[1, top - 1],
					[-1, top + 2],
					[2, top + 5]
				], [
					[6, top - 5],
					[5, top - 1],
					[8, top + 3]
				]]) P.slice(1).forEach((q, i) => out.stamp(poly(blank(), [
					h(P[i]),
					h(q),
					h([q[0] + 1.6, q[1]]),
					h([P[i][0] + 1.6, P[i][1]])
				], 5), "ice", { line: false }));
			},
			paint: ({ h, D, put, hex, zx, zy, tick }) => {
				const [x, y] = h([6, Math.min(...D.shape.map((v) => v[1])) - 5]), X = zx(x), Y = zy(y);
				loop(5, (i) => {
					const f = Math.floor(tick / 2), a = -2.7 + chance$1(f * 5 + i) * 2.4, n = 8 + chance$1(f + i * 3) * 12;
					let px = X, py = Y;
					loop(Math.floor(n), (q) => {
						px += Math.cos(a) + (chance$1(f + q + i * 9) - .5) * 1.6;
						py += Math.sin(a) + (chance$1(f + q * 3 + i) - .5) * 1.6;
						put(px, py, hex(q < n * .5 ? "#ffffff" : "#7fe0ff"));
					});
				});
			}
		}
	}),
	highhorse: (g) => {
		const B = g.bodyData, k = B ? 1.4 : 1, lift = B ? -B.hip[1] * (k - 1) : 0, up = ([x, y, r]) => [
			x,
			y - lift,
			r * .86
		];
		return {
			...g,
			size: (g.size || 1) * Math.min(1, 250 / ((-g.headData.at[1] + lift + 34) * (g.size || 1))),
			bodyData: B && {
				...B,
				hip: up(B.hip),
				mid: up(B.mid),
				chest: up(B.chest),
				leg: B.leg * .82,
				hock: B.hock?.map((v) => v * k),
				seg: B.seg?.map((v) => v * k * 1.04)
			},
			headData: {
				...g.headData,
				at: [g.headData.at[0], g.headData.at[1] - lift]
			},
			look: { head: ({ out, poly, blank, h, D }) => {
				const top = Math.min(...D.shape.map((v) => v[1]));
				out.stamp(poly(blank(), [
					[-6, top + 2],
					[-6, top - 1],
					[8, top - 1],
					[8, top + 2]
				].map(h), 1), "soot");
				out.stamp(poly(blank(), [
					[-3, top - 1],
					[-3, top - 13],
					[6, top - 13],
					[6, top - 1]
				].map(h), 2), "soot");
				out.stamp(poly(blank(), [
					[-3, top - 2],
					[-3, top - 5],
					[6, top - 5],
					[6, top - 2]
				].map(h), 3), "grand", { line: false });
				const [ex, ey] = D.eye, T = blank();
				loop(20, (i) => {
					const a = i / 20 * Math.PI * 2, [X, Y] = h([ex, ey]);
					poly(T, [
						[X + Math.cos(a) * 5.6 - .8, Y + Math.sin(a) * 5.6 - .8],
						[X + Math.cos(a) * 5.6 + .8, Y + Math.sin(a) * 5.6 - .8],
						[X + Math.cos(a) * 5.6 + .8, Y + Math.sin(a) * 5.6 + .8],
						[X + Math.cos(a) * 5.6 - .8, Y + Math.sin(a) * 5.6 + .8]
					], 4);
				});
				out.stamp(T, "orange", { line: false });
			} }
		};
	},
	loudmouth: (raw) => {
		const g = hybrid({
			head: "gorilla",
			body: raw.body,
			legs: "gorilla",
			tail: "hippo"
		}), k = sizeOf(g), D = g.headData, B = g.bodyData, big = raw.body === "hippo", skin = big ? "hippo" : blend$1("hippo", g.coat, .25), fur = big ? blend$1("gorilla", g.coat, .55) : g.coat, mouth = resizeHead(BIG_MOUTH, k);
		mouth.skin = [fur, BIG_MOUTH.skin[1].map(([t, P]) => [t, P.map((v) => v.map((n) => n * k))])];
		return {
			...g,
			face: skin,
			headCoat: fur,
			neck: fur,
			neckFade: big ? [
				1,
				.8,
				.6,
				.4,
				.2
			].map((t) => blend$1(fur, g.coat, t)) : void 0,
			legCoat: fur,
			pawCoat: fur,
			hindMark: big ? null : g.hindMark,
			bodyData: big ? {
				...B,
				seg: [
					B.seg[0],
					B.seg[1],
					B.seg[2] * .74,
					B.seg[3] * .74
				]
			} : B,
			headData: {
				...D,
				...mouth
			},
			look: {
				head: ({ tooth, j }) => {
					for (const [x, n, w] of [[
						27,
						10,
						5
					], [
						20,
						7,
						4
					]]) tooth(j, x * k, 0, -n, w);
				},
				paint: ({ h, D: E, p, put, hex, zx, zy, tick }) => {
					const loud = p.jaw > .2, [x, y] = h([Math.max(...E.shape.map((v) => v[0])), E.lipY]), X = zx(x) + 1, Y = zy(y);
					loop(loud ? 4 : 2, (i) => {
						const r = 7 + (tick * (loud ? 1.6 : .5) + i * 9) % (loud ? 38 : 18), c = hex(r < 14 ? "#ffffff" : r < 26 ? "#ffe08a" : "#ff9c2e");
						loop(Math.floor(r * 2.4), (q) => {
							const a = -.85 + q / (r * 2.4) * 1.7;
							put(X + Math.cos(a) * r, Y + Math.sin(a) * r, c);
							put(X + Math.cos(a) * r + 1, Y + Math.sin(a) * r, c);
						});
					});
				}
			}
		};
	},
	ninetails: (g) => ({
		...recoat(g, "arctic"),
		mark: null,
		legMark: null,
		hindMark: null,
		iris: ["#7fe8ff", "#2a8fd0"],
		tailGene: {
			...g.tailGene || g,
			tailMark: null,
			tailShape: []
		},
		look: {
			rear: ({ out, tube, B, b, p, tick }) => {
				const [hx, hy, hr] = B.hip, [x, y] = b(hx - hr + 5, hy - 4);
				loop(9, (i) => {
					const k = i % 2 ? 8 - (i >> 1) : i >> 1, a = Math.PI * (.93 + k * .066) + Math.sin(tick * .14 + k * .8) * .07 + p.tail * .4, n = 74 + 8 * Math.sin(k * 1.4), at = (d, bow, r) => [
						x + Math.cos(a) * d - Math.sin(a) * bow,
						y + Math.sin(a) * d + Math.cos(a) * bow,
						r
					];
					out.stamp(tube([
						at(0, 0, 3),
						at(n * .3, 5, 4.6),
						at(n * .68, 4, 7.4),
						at(n, -8, 1.6)
					], {
						fur: 2,
						hatch: .1
					}), "arctic", { far: k % 2 ? 1 : 0 });
					out.stamp(tube([at(n * .82, 0, 4.8), at(n, -8, 1.6)], {
						fur: 1.4,
						hatch: 0,
						add: 2
					}), "arctic", { line: false });
				});
			},
			paint: ({ B, b, zx, zy, put, hex, tick }) => {
				const [hx, hy] = B.hip, [x, y] = b(hx - 26, hy - 26);
				loop(5, (i) => {
					const a = tick * .05 + i * 1.257, X = zx(x) + Math.cos(a) * 34, Y = zy(y) + Math.sin(a) * 20;
					loop(9, (q) => put(X + q % 3 - 1, Y + Math.floor(q / 3) - 1, hex(q === 4 ? "#ffffff" : "#5fe0e0")));
				});
			}
		}
	}),
	unbreakable: (g) => ({
		...recoat(g, "scar"),
		iris: ["#ffce6a", "#b0702a"],
		look: {
			nape: ({ out, tube, b, h, B, D }) => {
				const [cx, cy] = B.chest, N = b(cx + 3, cy - 4), A = h([-7, 1]), m = Math.hypot(A[0] - N[0], A[1] - N[1]) || 1, ux = (A[0] - N[0]) / m, uy = (A[1] - N[1]) / m;
				loop(5, (i) => {
					const u = -.35 + i * .33, r = (D.neck[0] * (1 - u) + D.neck[1] * u) * (u < 0 ? .95 : 1), x = N[0] + ux * m * u, y = N[1] + uy * m * u;
					out.stamp(tube([
						[
							x - uy * r * .55 - 2,
							y + ux * r * .55,
							5
						],
						[
							x,
							y,
							6.4
						],
						[
							x + uy * r * .8 + 1,
							y - ux * r * .8,
							5.4
						]
					], { hatch: 0 }), "stone");
				});
			},
			body: ({ out, tube, poly, blank, back, B, b }) => {
				const [hx, hy, hr] = B.hip;
				for (const [q, w] of [[.86, 5], [.45, 6.5]]) {
					const e = Math.sqrt(1 - q * q) * hr;
					out.stamp(tube([
						[...b(hx - hr * q - 1, hy + e * .7), w],
						[...b(hx - hr * q - 2, hy), w + 1],
						[...b(hx - hr * q + 1, hy - e * .8), w]
					], { hatch: 0 }), "stone");
				}
				loop(5, (i) => {
					const [x, y, R] = back(.06 + i * .21);
					out.stamp(tube([
						[
							x - 4,
							y + R * .8,
							6
						],
						[
							x - 1,
							y + R * .25,
							8
						],
						[
							x + 2,
							y + 1,
							7
						]
					], { hatch: 0 }), "stone");
					for (const [dx, dy] of [[-3, .75], [2, .15]]) out.stamp(poly(blank(), [
						[x + dx - 1.4, y + R * dy - 1.4],
						[x + dx + 1.4, y + R * dy - 1.4],
						[x + dx + 1.4, y + R * dy + 1.4],
						[x + dx - 1.4, y + R * dy + 1.4]
					], 5), "stone", { line: false });
				});
				const [cx, cy, cr] = B.chest;
				loop(3, (i) => out.stamp(poly(blank(), [
					b(cx - 4 + i * 5, cy - cr * .5),
					b(cx - 2.6 + i * 5, cy - cr * .5),
					b(cx - 7 + i * 5, cy + cr * .4),
					b(cx - 8.4 + i * 5, cy + cr * .4)
				], 4), "flesh", { line: false }));
			},
			head: ({ out, poly, blank, h, D }) => {
				const [ex, ey] = D.eye, top = Math.min(...D.shape.map((v) => v[1]));
				out.stamp(poly(blank(), [
					[ex - 11, top + 3],
					[ex - 4, top - 2],
					[ex + 5, ey - 5],
					[ex + 11, ey - 2],
					[ex + 3, ey - 2],
					[ex - 9, ey + 1]
				].map(h), 3), "stone");
				out.stamp(poly(blank(), [
					[ex + 3, ey - 5],
					[ex + 4.6, ey - 5],
					[ex + 1.4, ey + 9],
					[ex, ey + 9]
				].map(h), 4), "flesh", { line: false });
			}
		}
	}),
	hogzilla: (raw) => {
		const k = sizeOf(raw) * 1.14, g = {
			...recoat(raw, "snowhog"),
			headData: boarish(raw, k)
		};
		return {
			...g,
			size: (g.size || 1) * Math.min(1.22, 205 / (-(g.headData.at[1] + topOf(g.headData) - 6) * (g.size || 1))),
			iris: ["#ff8a5a", "#b03a2a"],
			look: {
				body: ({ out, poly, blank, back, B, b }) => {
					loop(26, (i) => {
						const [x, y, r] = back(.02 + i % 13 * .075), low = i > 12, Y = y + r * (low ? 1.45 : .5), n = 8 + i * 5 % 5;
						out.stamp(poly(blank(), [
							[x - 3, Y - 3],
							[x + 3, Y - 3],
							[x - 2, Y + n]
						], low ? 3 : 4), "snowhog", { line: false });
					});
					const [cx, cy, cr] = B.mid;
					loop(3, (i) => out.stamp(poly(blank(), [
						b(cx - 5 + i * 5, cy - cr * .55),
						b(cx - 3.4 + i * 5, cy - cr * .55),
						b(cx - 7 + i * 5, cy + cr * .2),
						b(cx - 8.6 + i * 5, cy + cr * .2)
					], 4), "flesh", { line: false }));
					loop(11, (i) => {
						const [x, y] = back(.45 + i * .055), n = 4 + i * 3 % 4;
						out.stamp(poly(blank(), [
							[x - 3, y + 2],
							[x - 5, y - n],
							[x + 3, y + 2]
						], 3 + i % 2), "snowhog", { line: false });
					});
				},
				nape: (kit) => tusk(kit, FAR_TUSK, k, 1),
				head: (kit) => tusk(kit, BOAR_TUSK, k, 0)
			}
		};
	},
	awakening: (raw) => {
		const g = {
			...raw,
			headData: horned(raw)
		};
		return {
			...g,
			iris: ["#ff5a2a", "#c02a12"],
			look: { paint: (k) => {
				const { h, D, p, put, hex, zx, zy, tick, back } = k, up = p.jaw > .2 || Math.abs(p.head) > .2 || Math.abs(p.tilt) > .06, [ink, lid, red, gold] = [
					"#120d1c",
					RAMP[g.headCoat || g.coat][2],
					"#ff5a2a",
					"#ffd05a"
				].map(hex), s = 1 / (g.size || 1);
				onHead(k, D.eye, 5 * s, (a, b) => {
					const u = a / s, v = b / s, d = u * u / 25 + v * v / 16;
					return d > 1 ? null : !up ? Math.abs(v - 1) < .6 ? ink : lid : d > .72 || Math.abs(u) < 1.6 && Math.abs(v) < 1.6 ? ink : d > .42 ? red : gold;
				});
				const [nx, ny] = h([D.nose[0]?.[0] ?? D.fangs[0][0], (D.nose[0]?.[1] ?? 0) + 3]);
				loop(up ? 26 : 12, (i) => {
					const t = (tick * (up ? .07 : .03) + chance$1(i)) % 1, s = t < .3 ? 1 : 2, c = hex([
						"#ffffff",
						"#e6edf2",
						"#c2cedb"
					][Math.floor(t * 3)]), x = zx(nx) + 4 + t * (up ? 26 : 13), y = zy(ny) + Math.sin(i * 3 + tick * .1) * 3 * t + (up ? 4 * t : -10 * t);
					loop(s * s, (q) => put(x + q % s, y + Math.floor(q / s), c));
				});
				if (!up) loop(2, (i) => {
					const t = (tick * .025 + i * .5) % 1, [x, y] = h([4, Math.min(...D.shape.map((v) => v[1])) - 8]), n = 3 + i * 2, c = hex("#ffffff"), ox = zx(x) + 8 * t + i * 5, oy = zy(y) - 16 * t;
					loop(n, (q) => {
						put(ox + q, oy, c);
						put(ox + q, oy + n - 1, c);
						put(ox + n - 1 - q, oy + q, c);
					});
				});
				else loop(4, (i) => {
					const [x, y] = back(.2 + i * .2);
					loop(5, (q) => put(zx(x) - q % 2, zy(y) - 3 - q - (tick + i) % 3, hex("#ff8a3a")));
				});
			} }
		};
	},
	stampede: (g) => ({
		...g,
		headData: {
			...boarish(g, sizeOf(g) * (g.head === "bison" ? 1.2 : 1)),
			...g.head === "bison" ? {
				...resizeHead({
					earShape: HEAD.boar.earShape,
					crown: [[
						-9,
						-9,
						6
					], [
						-2,
						-13,
						6.4
					]]
				}, sizeOf(g) * 1.2),
				earGap: 5
			} : {},
			horns: resizeHead({ horns: HEAD.bison.horns.map((H) => ({
				...H,
				farTubes: H.farTubes.map((P) => P.map(([x, y, r]) => [
					x - 5,
					y + 5,
					r
				]))
			})) }, sizeOf(g) * 1.1).horns
		},
		iris: ["#f4f2ff", "#a8a2cc"],
		look: {
			nape: (kit) => tusk(kit, FAR_TUSK, sizeOf(g) * (g.head === "bison" ? 1.2 : 1), 1),
			head: (kit) => tusk(kit, BOAR_TUSK, sizeOf(g) * (g.head === "bison" ? 1.2 : 1), 0),
			paint: (k) => {
				const { px, hex, tick, put } = k, H = px.length / 4 / 400, own = px.slice(), tone = [
					hex("#d2cee8"),
					hex("#a8a2cc"),
					hex("#7a72a8")
				];
				for (const [n, dx, dy] of [
					[
						0,
						24,
						-5
					],
					[
						1,
						46,
						3
					],
					[
						2,
						66,
						-3
					]
				]) {
					const bob = Math.round(Math.sin(tick * .5 + n * 2) * 2);
					for (let y = 0; y < H; y++) for (let x = 0; x < 400 - dx; x++) {
						const Y = y - dy - bob;
						if (Y < 0 || Y >= H) continue;
						const i = (y * 400 + x) * 4;
						if (!own[(Y * 400 + x + dx) * 4 + 3] || px[i + 3]) continue;
						const edge = [
							[1, 0],
							[-1, 0],
							[0, 1],
							[0, -1]
						].some(([a, c]) => !own[((Y + c) * 400 + x + dx + a) * 4 + 3]);
						if (!edge && (x + y) % 2) continue;
						const c = tone[n];
						px[i] = c[0];
						px[i + 1] = c[1];
						px[i + 2] = c[2];
						px[i + 3] = edge ? 220 - n * 45 : 120 - n * 25;
					}
				}
				loop(34, (i) => {
					const t = (tick * .05 + chance$1(i)) % 1, x = 172 + OX + 40 - chance$1(i + 7) * 110 - t * 24, y = 296 + OY - t * (7 + chance$1(i + 2) * 12), s = 1 + Math.round(t * 3), c = hex(t < .4 ? "#f2dfb0" : t < .75 ? "#dcc08e" : "#b89468");
					loop(s * s, (q) => {
						if (chance$1(i + q) > t * .6) put(x + q % s, y + Math.floor(q / s), c);
					});
				});
			}
		}
	}),
	eyes: (g) => ({
		...g,
		iris: ["#ffd84f", "#ffae1e"],
		look: {
			head: ({ out, poly, blank, h, D }) => {
				const top = Math.min(...D.shape.map((v) => v[1]));
				for (const dx of [6, -1]) out.stamp(poly(blank(), [
					[-8 + dx, top - 3],
					[-9 + dx, top - 21],
					[-3 + dx, top - 4]
				].map(h), 1), "soot", { line: false });
				const [ex, ey] = D.eye;
				out.stamp(poly(blank(), [
					[ex - 8, ey - 1],
					[ex - 1, ey - 5.4],
					[ex + 7, ey - 2],
					[ex + 4, ey + 3.6],
					[ex - 1, ey + 4.6]
				].map(h), 1), "soot", { line: false });
			},
			paint: (k) => {
				const { h, D, put, hex, zx, zy, tick, p } = k, [ex, ey] = h(D.eye), X = Math.round(zx(ex)), Y = Math.round(zy(ey)), turn = p.head + p.tilt, wide = tick % 40 < 26 ? 1 : 0;
				const [K, A, L, W2] = [
					"#120d1c",
					"#ffae1e",
					"#ffe98a",
					"#ffffff"
				].map(hex);
				onHead(k, D.eye, 4.6, (u, v) => {
					const d = u * u / 17 + v * v / 9.5;
					return d > 1 ? null : Math.abs(u - 1) < .7 && Math.abs(v) < 2.4 ? K : Math.hypot(u + 1.4, v + 1.2) < .75 ? W2 : d > .6 ? A : L;
				});
				const r = 9 + (1 - wide) * 2;
				loop(4, (i) => {
					const a = i * Math.PI / 2 + turn;
					loop(5, (q) => {
						const R = r + q;
						put(X + Math.cos(a) * R, Y + Math.sin(a) * R, hex(q < 2 ? "#ffffff" : "#ffd84f"));
					});
				});
				loop(40, (i) => {
					const a = i / 40 * Math.PI * 2 + turn;
					if (i % 10 > 2) put(X + Math.cos(a) * r, Y + Math.sin(a) * r, hex("#ffd84f"));
				});
			}
		}
	})
};
const dress = (g, id) => LOOKS[id] ? LOOKS[id]({
	...g,
	headData: g.headData || HEAD[g.head]
}) : g;
// ../prototype5/feast.js
const FEAST = {
	width: 560,
	height: 250,
	frames: 92
};
const BITES$1 = 5;
const WALK = 12;
const EACH$1 = 12;
const DONE$1 = 72;
const ease$2 = (t) => t * t * (3 - 2 * t);
const seg$1 = (t, a, b) => ease$2(Math.max(0, Math.min(1, (t - a) / (b - a))));
const hex = (c) => [
	1,
	3,
	5
].map((i) => parseInt(c.slice(i, i + 2), 16));
const RED = [
	"#6a0f1e",
	"#a81a26",
	"#dc3a34",
	"#f0605a"
].map(hex);
const BONE = hex("#f2ecdc");
const SHADE = hex("#a89ca0");
const INK = hex("#1b1230");
const chance = (i) => {
	const v = Math.sin(i * 127.1) * 43758.5;
	return v - Math.floor(v);
};
const lay$1 = (foe) => {
	const B = foe.bodyData || BODY[foe.body];
	foe.headData || HEAD[foe.head];
	const S = foe.size || 1, spine = [
		B.hip,
		B.mid,
		B.chest
	];
	const pose = flat(foe), { dy } = pose, px = draw(foe, pose), solid = (x, y) => px[(y * 400 + x) * 4 + 3] > 0;
	px.fill(0, 475200);
	const at = (v) => Math.round(172 + v * S), from = at(B.hip[0] - B.hip[2] * .3), to = at(B.chest[0] + B.chest[2] * .3), top = {}, low = {};
	const edge = (x, side) => {
		const u = (x - 172) / S, [a, b] = u < spine[1][0] ? [spine[0], spine[1]] : [spine[1], spine[2]], t = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))), mid = a[1] + (b[1] - a[1]) * t, thick = a[2] + (b[2] - a[2]) * t;
		return Math.round(296 + (mid + dy + side * thick) * S);
	};
	for (let x = from - 14; x <= to + 14; x++) {
		let y = edge(x, -1);
		if (!solid(x, y - 12)) while (solid(x, y - 1)) y--;
		while (y < 296 && !solid(x, y)) y++;
		top[x] = y;
		low[x] = Math.min(295, edge(x, 1));
	}
	return {
		px,
		from,
		to,
		top,
		low,
		S,
		mid: (from + to) / 2 | 0
	};
};
const eaten = ({ px, from, to, top, low, S }, bites) => {
	const out = px.slice(), R = (to - from) / BITES$1 * .62 + 3;
	for (let x = from - 10; x <= to + 10; x++) for (let y = top[x] || 0; y <= (low[x] || 0); y++) {
		const i = (y * 400 + x) * 4;
		if (!px[i + 3]) continue;
		let gone = -9;
		for (let n = 0; n < bites; n++) {
			const cx = from + (n + .5) * (to - from) / BITES$1, deep = (low[Math.round(cx)] - top[Math.round(cx)]) * .92, d = 1 - Math.hypot((x - cx) / (R * 1.12), Math.max(0, y - top[x]) / (deep * 1.06)) - .1 * chance(x * 3 + y) * (y - top[x] > 3);
			gone = Math.max(gone, d);
		}
		if (gone < -.14) continue;
		if (gone < 0 && y - top[x] < low[x]) {
			[out[i], out[i + 1], out[i + 2]] = RED[1 + (x + y) % 3];
			continue;
		}
		const v = y - top[x], bend = Math.round((v / 9) ** 2 * 1.5), rib = ((x + bend) % 8 + 8) % 8, spine = v >= 2 && v <= 4, knob = (v === 1 || v === 5) && x % 4 < 2, last = v > (low[x] - top[x]) * (.8 - .3 * Math.abs((x - from) / (to - from) * 2 - 1) ** 2);
		if (spine || knob || rib < 2 && v > 4 && !last) [out[i], out[i + 1], out[i + 2]] = rib === 1 || v === 4 ? SHADE : BONE;
		else if (v > 5 && !last && (x + y * 3) % 23 === 0) [out[i], out[i + 1], out[i + 2]] = RED[1];
		else out[i + 3] = 0;
	}
	return out;
};
const sheet = () => {
	const c = document.createElement("canvas");
	c.width = 400;
	c.height = 312;
	return c;
};
const feast = (eater, foe) => {
	const you = {
		...eater,
		headData: {
			...eater.headData || HEAD[eater.head],
			tongue: void 0
		}
	};
	const it = lay$1(foe), layers = Array.from({ length: 6 }, (_, n) => {
		const c = sheet();
		c.getContext("2d").putImageData(new ImageData(eaten(it, n), 400, 312), 0, 0);
		return c;
	});
	const D = { reach: .9 * (296 - (296 + (you.headData || HEAD[you.head]).at[1])) };
	const me = sheet(), mg = me.getContext("2d");
	draw(you, { out: {} });
	const down = FEAST.height - 14 - 296, foeX = 300 - it.from, biteX = (n) => foeX + it.from + (n + .5) * (it.to - it.from) / BITES$1;
	return (g, frame) => {
		const t = Math.min(frame, FEAST.frames - 1), n = Math.max(0, Math.min(4, Math.floor((t - WALK) / EACH$1))), u = t < WALK || t >= DONE$1 ? 0 : (t - WALK) % EACH$1 / EACH$1, bites = t < WALK ? 0 : t >= DONE$1 ? BITES$1 : n + (u > .42 ? 1 : 0);
		const dip = t < WALK ? seg$1(t, 4, WALK) * .55 : t >= DONE$1 ? .55 * (1 - seg$1(t, DONE$1, 78)) : .55 + .45 * seg$1(u, .05, .36) - .45 * seg$1(u, .5, .75), jaw = t < WALK || t >= DONE$1 ? 0 : u < .3 ? .5 * seg$1(u, 0, .2) : u < .42 ? .5 * (1 - seg$1(u, .3, .42)) : .07 + .1 * Math.max(0, Math.sin(u * 40));
		const burp = t >= 81 && t < 87, target = [biteX(n), it.top[Math.round(biteX(n) - foeX)] + down + 6], wide = target[0] - (t < DONE$1 ? 0 : 4), pose = {
			tick: t,
			tail: Math.sin(t * .5) * .3,
			jaw: burp ? .5 : jaw,
			head: .62 * dip - (burp ? .22 : 0),
			tilt: .07 * dip,
			dy: 3 * dip,
			blink: t >= 77 && t < 81,
			out: {}
		};
		draw(you, pose);
		const lack = target[1] - down - pose.out.mouth[1], S = you.size || 1;
		pose.hy = Math.max(-20, Math.min(D.reach, lack / S)) * dip;
		pose.hx = 5 * dip;
		const px = draw(you, pose), x0 = Math.round(wide - pose.out.mouth[0] - (t < WALK ? 30 * (1 - seg$1(t, 0, WALK)) : 0)), mouth = [x0 + pose.out.mouth[0], down + pose.out.mouth[1]];
		mg.putImageData(new ImageData(px, 400, 312), 0, 0);
		g.clearRect(0, 0, FEAST.width, FEAST.height);
		const dot = (x, y, c, w = 1, h = w) => {
			g.fillStyle = `rgb(${c})`;
			g.fillRect(Math.round(x), Math.round(y), w, h);
		}, ground = down + 296;
		if (bites) {
			for (let i = -8 * bites; i < 8 * bites; i++) if (chance(i) > .12 || Math.abs(i) < 5 * bites) dot(foeX + it.mid + i, ground - 1 + (i % 3 ? 0 : 1), RED[Math.abs(i) > 5 * bites ? 0 : 1], 1, 2);
		}
		g.drawImage(layers[bites], foeX, down);
		g.drawImage(me, x0, down);
		for (let b = 0; b < bites; b++) for (let i = 0; i < 7; i++) {
			const age = (t - WALK - b * EACH$1 - EACH$1 * .42) / 11;
			if (age < 0 || age > 1.3 + i * .2) continue;
			const a = Math.min(1, age), vx = (chance(b * 9 + i) - .5) * 60, up = 18 + 22 * chance(b * 5 + i * 3), x = biteX(b) + vx * a, y = Math.min(ground - 2, it.top[Math.round(biteX(b) - foeX)] + down - up * 4 * a * (1 - a) + (ground - it.top[Math.round(biteX(b) - foeX)] - down) * a * a);
			dot(x - 1, y - 1, INK, i % 3 ? 3 : 4, i % 3 ? 3 : 4);
			dot(x, y, i % 4 === 3 ? BONE : RED[2 + i % 2], i % 3 ? 1 : 2);
		}
		if (burp) {
			const q = (t - DONE$1 - 9) / 6;
			for (let i = 0; i < 6; i++) {
				const r = 2 + (1 - Math.abs(i - 3) / 3) * 3 * q;
				dot(mouth[0] + 4 + i * 3 * q + q * 8, mouth[1] - 3 - q * 7 + i % 2 * 4 - r / 2, i % 2 ? [
					190,
					226,
					120
				] : [
					150,
					198,
					90
				], Math.ceil(r));
			}
		}
		if (t >= 78) {
			const y = mouth[1] - 26 - (t - DONE$1 - 6) * .8;
			for (let i = 0; i < 18; i++) {
				const s = Math.sin(i * .55 + t * .25), x = mouth[0] - 6;
				dot(x + s * 5, y + i, [
					255,
					201,
					77
				], 2);
				dot(x - s * 5, y + i, [
					95,
					224,
					224
				], 2);
				if (i % 4 === 1) {
					for (let q = -3; q <= 3; q++) if (Math.abs(q) < Math.abs(s * 5) - 1) dot(x + q, y + i, [
						244,
						231,
						198
					]);
				}
			}
		}
	};
};
// ../prototype5/lick.js
const FIRST = 9;
const EACH = 7;
const LICKS = 4;
const DONE = 37;
const LICK = {
	width: 440,
	height: 310,
	frames: 54,
	lands: Array.from({ length: LICKS }, (_, n) => FIRST + n * EACH + 1)
};
const ease$1 = (t) => t * t * (3 - 2 * t);
const seg = (t, a, b) => ease$1(Math.max(0, Math.min(1, (t - a) / (b - a))));
const LONG = 45;
const sore = (gene) => {
	const B = gene.bodyData || BODY[gene.body], D = gene.headData || HEAD[gene.head], [x, y, r] = B.chest, low = gene.look?.sever || y - D.at[1] > LONG;
	return low ? {
		low,
		x: (B.foreX ?? 21) + 7,
		y: Math.max(-34, y * .5)
	} : {
		low,
		x: x - r * .8,
		y: y + r * .05
	};
};
const crosses = (g, x, y, age) => {
	for (const [i, dx, late, size] of [
		[
			0,
			-9,
			0,
			2
		],
		[
			1,
			8,
			3,
			2
		],
		[
			2,
			0,
			6,
			3
		]
	]) {
		const t = age - late;
		if (t < 0 || t > 10) continue;
		const X = Math.round(x + dx + Math.sin(t * .7 + i) * 1.5), Y = Math.round(y - 6 - t * 2.4);
		for (const [grow, colour] of [[1, "#1b1230"], [0, t > 7 ? "#5fae5a" : "#a6e05a"]]) {
			g.fillStyle = colour;
			g.fillRect(X - size - grow, Y - grow, size * 2 + 1 + grow * 2, 1 + grow * 2);
			g.fillRect(X - grow, Y - size - grow, 1 + grow * 2, size * 2 + 1 + grow * 2);
		}
	}
};
const lick = (gene) => {
	const S = gene.size || 1, spot = sore(gene), sheet = document.createElement("canvas");
	sheet.width = 400;
	sheet.height = 312;
	const D = gene.headData || HEAD[gene.head], chin = Math.max(...D.shape.map((v) => v[1])), rest = draw(gene, {});
	let left = 400, right = 0;
	for (let i = 3; i < rest.length; i += 4) if (rest[i]) {
		left = Math.min(left, (i >> 2) % 400);
		right = Math.max(right, (i >> 2) % 400);
	}
	const x0 = Math.round(LICK.width / 2 - (left + right) / 2), down = LICK.height - 14 - 296;
	return (g, frame) => {
		const t = Math.min(frame, LICK.frames - 1), there = seg(t, 1, 8) * (1 - seg(t, DONE, 43)), u = t < FIRST || t >= DONE ? -1 : (t - FIRST) % EACH / EACH;
		const stroke = u < 0 ? 0 : seg(u, .1, .62), out = u < 0 ? 0 : Math.min(1, seg(u, -.15, .14), 1 - seg(u, .62, .85)), proud = seg(t, 43, 46);
		const pose = {
			tick: t,
			tail: .12 + Math.sin(t * .45) * .12,
			turn: spot.low ? 1 : Math.cos(Math.PI * there),
			jaw: (D.tongue ? .24 : .08) * out,
			lick: out,
			blink: there > .25 && there < 1 || u >= 0 || t > 46 && t < 49,
			paw: spot.low ? [5 * there, -9 * there] : [0, 0],
			out: {}
		};
		pose.head = (spot.low ? .75 : .38) * there - .16 * proud;
		draw(gene, pose);
		const aim = [172 + spot.x * S, 296 + (spot.y + 7 - 13 * stroke) * S];
		pose.hx = (aim[0] - pose.out.mouth[0]) / S * there;
		pose.hy = Math.max(-9 * stroke, Math.min((aim[1] - pose.out.mouth[1]) / S, -3 - chin - D.at[1])) * there - 3 * proud;
		sheet.getContext("2d").putImageData(new ImageData(draw(gene, pose), 400, 312), 0, 0);
		g.clearRect(0, 0, LICK.width, LICK.height);
		g.drawImage(sheet, x0, down);
		if (t >= 34) crosses(g, x0 + 172 + spot.x * S, down + 296 + (spot.y - 6) * S, t - DONE + 3);
	};
};
// src/art/animal.ts
const SHEET = {
	w: 400,
	h: 312,
	x: 172,
	y: 296
};
const GENES = /* @__PURE__ */ new Map();
const geneOf = ({ genome, mutations, secret }, broken = []) => {
	const { head, body, legs, tail } = genome;
	const key = [
		head,
		body,
		legs,
		tail,
		secret ?? "",
		...mutations,
		"-",
		...broken
	].join(" ");
	const known = GENES.get(key);
	if (known !== void 0) return known;
	const plain = hybrid({
		head,
		body,
		legs,
		tail
	}, secret === null ? MIXED : 0);
	if (plain === null) throw new Error(`no picture of ${key}`);
	const born = secret === null ? plain : dress(plain, secret);
	const grown = mutations.length === 0 ? born : mutate(born, mutations);
	const gene = broken.length === 0 ? grown : maim(grown, broken);
	GENES.set(key, gene);
	return gene;
};
const woundsOf = ({ parts }) => PARTS.filter((part) => part !== "body" && parts[part] === 0);
const REACHES = /* @__PURE__ */ new WeakMap();
const spot = ([x, y] = [172, 256]) => [x - 172, 296 - y];
const measure = (gene) => {
	const out = {};
	const pixels = draw(gene, {
		tick: 0,
		out
	});
	let [left, right, top] = [
		400,
		0,
		312
	];
	for (let i = 0; i < 124800; i++) {
		if (pixels[i * 4 + 3] === 0) continue;
		left = Math.min(left, i % 400);
		right = Math.max(right, i % 400);
		top = Math.min(top, Math.floor(i / 400));
	}
	return {
		front: right - 172,
		back: 172 - left,
		top: 296 - top,
		spots: {
			head: spot(out.head),
			body: spot(out.body),
			legs: spot(out.legs),
			tail: spot(out.tail)
		}
	};
};
const reachOf = (gene) => {
	const known = REACHES.get(gene) ?? measure(gene);
	REACHES.set(gene, known);
	return known;
};
// src/ui/portrait.ts
const FAR = {
	w: 84,
	h: 68
};
const NEAR = {
	w: 63,
	h: 51
};
const SMALL = 90;
const TICK = 10;
const picture = (creature, extra) => draw(geneOf({
	...creature,
	mutations: [...creature.mutations, ...extra]
}), { tick: TICK }).slice();
const coloursOf = (pixels) => new Uint32Array(pixels.buffer, pixels.byteOffset, SHEET.w * SHEET.h);
const WIDE = SHEET.w + 1;
const tally = (before, after) => {
	const sums = new Uint32Array(WIDE * (SHEET.h + 1));
	const [was, is] = [coloursOf(before), coloursOf(after)];
	for (let y = 0; y < SHEET.h; y++) {
		let row = 0;
		for (let x = 0; x < SHEET.w; x++) {
			const i = y * SHEET.w + x;
			if (was[i] !== is[i]) row++;
			sums[(y + 1) * WIDE + x + 1] = (sums[y * WIDE + x + 1] ?? 0) + row;
		}
	}
	return sums;
};
const within = (sums, x, y, w, h) => (sums[(y + h) * WIDE + x + w] ?? 0) - (sums[y * WIDE + x + w] ?? 0) - (sums[(y + h) * WIDE + x] ?? 0) + (sums[y * WIDE + x] ?? 0);
const rowFor = (id, sums, h) => {
	if (id === "shock") return SHEET.y + 5 - h;
	if (id !== "stinger") return null;
	let top = 0;
	while (top < SHEET.h - h && within(sums, 0, top, SHEET.w, 1) === 0) top++;
	return Math.min(SHEET.h - h, Math.max(0, top - 3));
};
const lookAt = (creature, id) => {
	const pixels = picture(creature, [id]);
	const sums = tally(picture(creature, []), pixels);
	const { w, h } = reachOf(geneOf(creature)).top < SMALL ? NEAR : FAR;
	const row = rowFor(id, sums, h);
	let best = {
		x: 0,
		y: 0,
		score: -1
	};
	for (let y = row ?? 0; y <= (row ?? SHEET.h - h); y++) for (let x = 0; x <= SHEET.w - w; x++) {
		const score = within(sums, x, y, w, h) + within(sums, x + (w >> 2), y + (h >> 2), w >> 1, h >> 1) * .6;
		if (score > best.score) best = {
			x,
			y,
			score
		};
	}
	return {
		w,
		h,
		x: best.x,
		y: best.y,
		pixels,
		changed: within(sums, best.x, best.y, w, h)
	};
};
const DIM = .4;
const greyed = (pixels) => pixels.map((value, i) => i % 4 === 3 ? value : ((pixels[i - i % 4] ?? 0) * .3 + (pixels[i - i % 4 + 1] ?? 0) * .59 + (pixels[i - i % 4 + 2] ?? 0) * .11) * DIM);
const fadeIn = (context, { w, h }) => {
	const veil = context.createLinearGradient(0, 0, w, 0);
	veil.addColorStop(.12, "rgba(0,0,0,0)");
	veil.addColorStop(.48, "#000");
	Object.assign(context, {
		globalCompositeOperation: "destination-over",
		fillStyle: "rgba(26,20,48,.4)"
	});
	context.fillRect(0, 0, w, h);
	Object.assign(context, {
		globalCompositeOperation: "destination-in",
		fillStyle: veil
	});
	context.fillRect(0, 0, w, h);
};
const develop = (shot, shut) => {
	const { x, y, w, h, pixels } = shot;
	const canvas = makeCanvas(w, h);
	const context = canvas.getContext("2d");
	context?.putImageData(new ImageData(new Uint8ClampedArray(shut ? greyed(pixels) : pixels), SHEET.w, SHEET.h), -x, -y);
	if (context !== null) fadeIn(context, shot);
	return canvas;
};
const TAKEN = /* @__PURE__ */ new Map();
const portraitOf = ({ creature, id }, shut) => {
	const { head, body, legs, tail } = creature.genome;
	const key = [
		head,
		body,
		legs,
		tail,
		...creature.mutations,
		id,
		shut
	].join(" ");
	const known = TAKEN.get(key);
	if (known !== void 0) return known;
	const canvas = develop(lookAt(creature, id), shut);
	TAKEN.set(key, canvas);
	return canvas;
};
const behind = (self, [w, h], shut) => {
	const { creature: { genome: { head, body, legs, tail }, mutations } } = self;
	const key = [
		"behind",
		head,
		body,
		legs,
		tail,
		...mutations,
		"-",
		...woundsOf(self),
		w,
		h,
		shut
	].join(" ");
	const known = TAKEN.get(key);
	if (known !== void 0) return known;
	const [across, up] = reachOf(geneOf(self.creature)).spots.tail;
	const pixels = draw(geneOf(self.creature, woundsOf(self)), {
		tick: TICK,
		tail: .5
	});
	const facing = makeCanvas(SHEET.w, SHEET.h);
	facing.getContext("2d")?.putImageData(new ImageData(new Uint8ClampedArray(shut ? greyed(pixels) : pixels), SHEET.w, SHEET.h), 0, 0);
	const canvas = makeCanvas(w, h);
	const context = canvas.getContext("2d");
	if (context !== null) {
		context.scale(-1, 1);
		context.drawImage(facing, -w - Math.round(SHEET.x + across + 10 - w / 2), -Math.round(SHEET.y - up - h / 2));
		context.resetTransform();
		fadeIn(context, {
			w,
			h
		});
	}
	TAKEN.set(key, canvas);
	return canvas;
};
const CLOSE = {
	w: 66,
	h: 46
};
const woundAt = ({ self, part }) => {
	const [across, up] = reachOf(geneOf(self.creature)).spots[part];
	const low = part === "legs" ? SHEET.y + 5 - CLOSE.h : SHEET.y - up - CLOSE.h / 2;
	return {
		...CLOSE,
		x: Math.min(SHEET.w - CLOSE.w, Math.max(0, Math.round(SHEET.x + across - CLOSE.w * .55))),
		y: Math.min(SHEET.h - CLOSE.h, Math.max(0, Math.round(low))),
		pixels: draw(geneOf(self.creature, woundsOf(self)), { tick: TICK }).slice()
	};
};
const woundOf = (wound, shut) => {
	const { creature: { genome: { head, body, legs, tail }, mutations } } = wound.self;
	const key = [
		"wound",
		head,
		body,
		legs,
		tail,
		...mutations,
		"-",
		...woundsOf(wound.self),
		"-",
		wound.part,
		shut
	].join(" ");
	const known = TAKEN.get(key);
	if (known !== void 0) return known;
	const canvas = develop(woundAt(wound), shut);
	TAKEN.set(key, canvas);
	return canvas;
};
// src/ui/controls.ts
const LEAVING = skin("#5d5470", "#352e44");
const coverSkin = (cover) => typeof cover === "string" ? skin(...coloursOf$1(cover)) : LEAVING;
const lay = (pen, picture, [x, y, w, h]) => {
	const high = picture.height * w / picture.width;
	pen.picture(picture, [
		x,
		y + h - high,
		w,
		high
	]);
};
const layCover = (pen, cover, box, shut) => {
	const [x, y, w, h] = box;
	if (typeof cover === "string") {
		lay(pen, coverOf(cover, [w, Math.ceil(h)], shut), box);
		return;
	}
	const wide = w * .65;
	lay(pen, behind(cover.leaving, [Math.round(wide * 1.5), Math.ceil(h * 1.5)], shut), [
		x + w - wide,
		y,
		wide,
		h
	]);
};
const signOn = ({ icon, place }) => icon === "lock" || icon === "bone" && place !== null ? icon : null;
const PITCH = 9;
const paintOver = (pen, { title, note, cover, press }, [x, row, w], { ink, ledge }) => {
	const [from, at] = typeof cover === "string" ? [x + w / 2, {
		align: "middle",
		room: w - 16,
		edge: ledge
	}] : [x + 9, {
		room: w - 40,
		edge: ledge
	}];
	pen.text(title, from, row - (note === "" ? 0 : 4), ink, at);
	pen.text(note, from, row + 6, press === null ? ink : GOLD, {
		...at,
		size: .85
	});
};
const edgeOn = (place, edge) => place === null ? {} : { edge };
const paintName = (pen, card, [x, y, w, h], { ink, ledge }) => {
	const sign = signOn(card);
	if (sign !== null) pen.icon(sign, x + w / 2 - 5, y + 3.5, sign === "bone" ? GOLD : ink, 10);
	const { title, note, place, cover, pips: [full, all] } = card;
	const row = y + h / 2 - 3.5 - (all > 0 ? 4 : 0) + (sign === null ? 0 : 5);
	if (cover !== null) paintOver(pen, card, [
		x,
		row,
		w,
		h
	], {
		ink,
		ledge
	});
	else if (note === "") pen.text(title, x + w / 2, row, ink, {
		align: "middle",
		room: w - 16,
		...edgeOn(place, ledge)
	});
	else {
		pen.text(title, x + 10, row, ink, { room: w - 26 - pen.width(note) });
		pen.text(note, x + w - 10, row, ink, { align: "right" });
	}
	const from = x + w / 2 - (all * PITCH - 2) / 2;
	for (let k = 0; k < all; k++) pen.slab([
		from + k * PITCH,
		y + h - (sign === null ? 11 : 9),
		7,
		4
	], k < full ? GOLD : EMPTY, 2);
};
const skinOf = ({ move, place, cover, press, on }) => {
	if (press === null) return SHUT.plain;
	if (on) return PICKED;
	if (move !== null) return MOVES[move];
	if (cover !== null) return coverSkin(cover);
	return place === null ? KINS.plain : AREAS[place];
};
const paintCard = (pen, card, touch) => {
	const look = skinOf(card);
	const { place, press, cover } = card;
	const shut = press === null;
	const scenery = place === null ? null : sceneryOf(place, shut);
	const face = paintPill(pen, card.box, look, shut ? "none" : touch, (box) => {
		if (scenery !== null) lay(pen, scenery, box);
		if (cover !== null) layCover(pen, cover, box, shut);
	});
	if (card.move === null) paintName(pen, card, face, look);
	else paintAttack(pen, card, face, look.ink);
};
const paintMeter = (pen, full, [x, y, w, h], on) => {
	const [low, fine] = on ? ["#b3203a", "#1f7a3d"] : ["#ff6b7d", "#6fdc92"];
	pen.slab([
		x,
		y,
		w,
		h
	], EMPTY, h / 2);
	pen.slab([
		x,
		y,
		w * full,
		h
	], full < .35 ? low : fine, h / 2);
};
const paintLeft = (pen, { title, on }, [full, all], [x, y, w, h], ink) => {
	const dot = on ? ink : GOLD;
	pen.text(title, x + 8, y + h / 2 - 3.5, ink, { room: w - 16 - all * 7 });
	for (let k = 0; k < all; k++) pen.slab([
		x + w - 7 - (all - k) * 7,
		y + h / 2 - 2.5,
		5,
		5
	], k < full ? dot : EMPTY, 2.5);
};
const paintLines = (pen, { title, note, meter }, [x, y, w, h], ink) => {
	const middle = x + w / 2;
	pen.text(title, middle, y + (note === "" ? h / 2 - 3.5 - (meter < 0 ? 0 : 1.6) : 3.4), ink, {
		align: "middle",
		room: w - 10
	});
	pen.text(note, middle, y + 11.6, ink, {
		align: "middle",
		room: w - 10,
		size: .88
	});
};
const PRICEY = "#ff9aa5";
const EFFECT = {
	size: .79,
	room: 73,
	step: 7
};
const paintPrice = (pen, price, [x, y], shut) => {
	const wide = pen.width(price, { size: .85 }) + 10;
	pen.slab([
		x,
		y,
		wide,
		10
	], INK$1, 5);
	pen.text(price, x + wide / 2, y + 1.5, shut ? PRICEY : GOLD, {
		size: .85,
		align: "middle"
	});
};
const paintGene = (pen, { title, note, price, press, box }, gene, touch) => {
	const shut = press === null;
	const look = shut ? SHUT.plain : growthOf(gene.id);
	const [x, y] = paintPill(pen, box, look, shut ? "none" : touch, ([left, top, w, h]) => {
		pen.picture(portraitOf(gene, shut), [
			left + w - 56,
			top,
			56,
			h
		]);
	});
	const soft = { edge: `${look.face}b0` };
	const lines = linesIn(note, EFFECT.room, (words) => pen.width(words, { size: EFFECT.size }));
	const top = y + (lines.length > 1 ? 4.4 : 7.6);
	pen.text(title, x + 8, top, look.ink, {
		size: .95,
		room: 78,
		...soft
	});
	for (const [i, line] of lines.entries()) pen.text(line, x + 8, top + 8.6 + i * EFFECT.step, look.ink, {
		size: EFFECT.size,
		room: EFFECT.room,
		raw: i > 0,
		...soft
	});
	const low = top + 10.4 + lines.length * EFFECT.step;
	paintPrice(pen, price, [x + 8, low], shut);
};
const paintWound = (pen, { title, note, meter, press, box }, wound, touch) => {
	const shut = press === null;
	const look = shut ? SHUT.plain : GROWTHS[wound.part];
	const [x, y, , h] = paintPill(pen, box, look, shut ? "none" : touch, ([left, top, w, high]) => {
		pen.picture(woundOf(wound, shut), [
			left + w - 44,
			top,
			44,
			high
		]);
	});
	pen.text(title, x + 8, y + 3.6, look.ink, {
		size: .9,
		room: 60,
		edge: `${look.face}b0`
	});
	paintPrice(pen, note, [x + 7, y + 12.6], shut);
	paintMeter(pen, meter, [
		x + 8,
		y + h - 5,
		34,
		2
	], false);
};
const paintPlain = (pen, chip, touch) => {
	const { box, icon, meter, press, on, kin, left } = chip;
	const wakes = press === null ? SHUT[kin] : KINS[kin];
	const look = on ? PICKED : wakes;
	const face = paintPill(pen, box, look, press === null ? "none" : touch);
	const [x, y, w, h] = face;
	if (icon !== null) pen.icon(icon, x + w / 2 - 6.5, y + h / 2 - 6.5, look.ink);
	if (left === null) paintLines(pen, chip, face, look.ink);
	else paintLeft(pen, chip, left, face, look.ink);
	if (meter >= 0) paintMeter(pen, meter, [
		x + 9,
		y + h - 3.6,
		w - 18,
		1.8
	], on);
};
const paintKind = (pen, { title, box, press, on }, origin, touch) => {
	const look = homeSkin(origin);
	const face = paintPill(pen, box, look, press === null ? "none" : touch, (whole) => {
		lay(pen, homeStrip(origin), whole);
	});
	const [x, y, w, h] = face;
	if (origin.extinct) pen.picture(stoneRim(), face);
	if (on) pen.ring([
		x,
		y,
		w,
		h
	], GOLD, h / 2, 2.6);
	pen.text(title, x + w / 2, y + h / 2 - 3.5, look.ink, {
		align: "middle",
		room: w - 14,
		edge: look.ledge
	});
};
const paintLeaving = (pen, { title, box, press }, cover, touch) => {
	const shut = press === null;
	const look = shut ? SHUT.plain : coverSkin(cover);
	const [x, y, , h] = paintPill(pen, box, look, shut ? "none" : touch, (whole) => {
		layCover(pen, cover, whole, shut);
	});
	pen.text(title, x + 8, y + h / 2 - 3.5, look.ink, { edge: look.ledge });
};
const paintChip = (pen, chip, touch) => {
	if (chip.gene !== null) paintGene(pen, chip, chip.gene, touch);
	else if (chip.wound !== null) paintWound(pen, chip, chip.wound, touch);
	else if (chip.origin !== null) paintKind(pen, chip, chip.origin, touch);
	else if (chip.cover === null) paintPlain(pen, chip, touch);
	else paintLeaving(pen, chip, chip.cover, touch);
};
// src/ui/tags.ts
const STATUS_HINTS = {
	bleed: "loses health with every hit it lands",
	poison: "loses more health each turn",
	stun: "misses its next turn",
	blind: "misses half its blows and cannot aim",
	fear: "loses charge every turn",
	rage: "hits harder but cannot guard"
};
const signed = (value) => value > 0 ? `+${value}` : String(value);
const turns = (count) => `${count} more turn${count === 1 ? "" : "s"}`;
const PER_ROW = 3;
const SIZE = {
	w: 42,
	h: 11,
	across: 45,
	down: 13
};
const statusTag = (each, left) => ({
	words: each,
	mood: each,
	hint: `${each}: ${STATUS_HINTS[each]}${each === "stun" ? "" : `, ${turns(left)}`}`
});
const statTag = (stat, by) => ({
	words: `${stat} ${signed(by)}`,
	mood: by > 0 ? "up" : "down",
	hint: `${stat} ${signed(by)} for the rest of this fight`
});
const tagsOf = (fighter, x) => {
	const { status, mods } = fighter;
	return [...STATUSES.filter((each) => status[each] > 0).map((each) => statusTag(each, status[each])), ...STATS.filter((each) => mods[each] !== 0).map((each) => statTag(each, mods[each]))].map(({ words, mood, hint }, i) => ({
		words,
		mood,
		hint,
		box: [
			x + i % PER_ROW * SIZE.across,
			50 + Math.floor(i / PER_ROW) * SIZE.down,
			SIZE.w,
			SIZE.h
		]
	}));
};
const pushed = (by, stat) => `${signed(by)} ${stat.charAt(0).toUpperCase()}${stat.slice(1)}`;
// src/ui/widgets.ts
const healthTint = (hp) => {
	if (hp > .5) return ["#3fa66a", "#8fdc8a"];
	return hp > .25 ? ["#d8932f", "#ffd268"] : ["#b52f45", "#f27a72"];
};
const paintTag = (pen, words, mood, [x, y, w, h]) => {
	pen.slab([
		x,
		y,
		w,
		h
	], INK$1, 3.5);
	pen.text(words, x + w / 2, y + (mood === "rage" ? 1.25 : 2), MOODS[mood], {
		align: "middle",
		room: w - 5,
		...mood === "rage" ? {
			size: 1.15,
			face: "angry"
		} : { size: .9 }
	});
};
const STANDS = {
	full: "#2f6f98",
	spent: "#d3c1a2"
};
const paintStands = (pen, x, last, most) => {
	const stands = Math.max(last, most);
	for (let k = 0; k < stands; k++) pen.icon("stand", x - k * 9.4, 27, k < last ? STANDS.full : STANDS.spent, 9.6);
	return stands;
};
const paintPlate = (pen, { x, fighter, level }) => {
	const { creature, hp, last, rank } = fighter;
	const [main, bright] = healthTint(hp);
	pen.slab([
		x,
		24,
		132,
		24
	], INK$1, 5);
	pen.slab([
		x + 1,
		25,
		130,
		22
	], CREAM, 4);
	const grade = `Lv. ${level}`;
	const room = 112 - paintStands(pen, x + 117, last, standsOf(creature, rank)) * 9 - pen.width(grade);
	const name = titleOf(creature);
	pen.text(name, x + 6, 28, "#2b1d3f", { room });
	pen.text(grade, x + 10 + Math.min(room, pen.width(name)), 28, "#8f5710");
	pen.slab([
		x + 6,
		38,
		120,
		5.5
	], INK$1, 2.75);
	if (hp > 0) {
		pen.slab([
			x + 6.75,
			38.75,
			hp * 118.5,
			4
		], main, 2);
		pen.slab([
			x + 8,
			39.25,
			hp * 118.5 - 2.5,
			1
		], bright, .5);
	}
	for (const { words, mood, box } of tagsOf(fighter, x)) paintTag(pen, words, mood, box);
};
const paintField = (pen, { box: [x, y, w, h], words, blink }) => {
	pen.slab([
		x,
		y,
		w,
		h
	], GOLD, 6);
	pen.slab([
		x + 2,
		y + 2,
		w - 4,
		h - 4
	], INK$1, 4.5);
	const middle = x + (w >> 1);
	pen.text(words, middle, y + h / 2 - 6, CREAM, {
		size: 1.8,
		align: "middle",
		room: w - 24
	});
	if (blink) pen.slab([
		middle + (words === "" ? 0 : Math.min(w - 24, pen.width(words, { size: 1.8 })) / 2 + 2),
		y + h / 2 - 7,
		1.5,
		14
	], GOLD, .75);
};
const paintWords = (pen, { x, y, words }) => {
	if (words === "") return;
	const width = Math.min(360, pen.width(words) + 16);
	pen.slab([
		x - width / 2,
		y,
		width,
		15
	], INK$1, 5);
	pen.text(words, x, y + 4, CREAM, {
		align: "middle",
		room: 348
	});
};
const paint = (pen, widget, touch = "none") => {
	switch (widget.kind) {
		case "card":
			paintCard(pen, widget, touch);
			break;
		case "chip":
			paintChip(pen, widget, touch);
			break;
		case "spot": break;
		case "field":
			paintField(pen, widget);
			break;
		case "plate":
			paintPlate(pen, widget);
			break;
		case "chart":
			paintChart(pen, widget);
			break;
		case "icon":
			pen.slab([
				widget.x - 3,
				widget.y - 2,
				17,
				15
			], INK$1, 4);
			pen.icon(widget.icon, widget.x, widget.y, CREAM, 11);
			break;
		case "words": paintWords(pen, widget);
	}
};
// src/ui/camera.ts
const FIELD = {
	x: 104,
	w: 376,
	h: 270,
	middle: 292,
	floor: 214
};
const FARTHEST = 1.66;
const GAP = {
	near: 44,
	far: 76
};
const EDGE = 12;
const TALLEST = 160;
const pullBack = (need, dots) => {
	if (need <= 1) return 1;
	const crisp = dots / Math.max(1, Math.floor(dots / need));
	return Math.min(FARTHEST, crisp >= need && crisp <= need * 1.25 ? crisp : need);
};
const toScreen = ([x, y], zoom) => [FIELD.middle + (x - WORLD.middle) / zoom, FIELD.floor + (y - WORLD.floor) / zoom];
const HEAD_LEAVES = 120;
const pinned = (nose, { front, spots }, growth) => {
	const legs = Math.min(1, Math.max(0, (spots.head[1] * growth - HEAD_LEAVES) / 110));
	return Math.round(nose - (front + (spots.legs[0] - front) * legs) * growth - 34 * legs);
};
const pivot = ({ front, back }, growth) => (front - back) * growth;
const standFor = ({ you, foe }) => {
	const [mine, theirs] = [reachOf(geneOf(you.creature)), reachOf(geneOf(foe.creature))];
	const bodies = mine.back + mine.front + theirs.front + theirs.back + 24;
	const gap = Math.min(GAP.far, Math.max(GAP.near, FIELD.w - bodies));
	const nose = WORLD.middle - (bodies + gap) / 2 + EDGE + mine.back + mine.front;
	const growth = growthOf$1(you.creature);
	return {
		need: Math.max((bodies + gap) / FIELD.w, mine.top / TALLEST, theirs.top / TALLEST),
		lunge: (gap + 14) / (GAP.far + 14),
		you: {
			reach: mine,
			growth,
			x: growth === 1 ? Math.round(nose - mine.front) : pinned(nose, mine, growth)
		},
		foe: {
			reach: theirs,
			growth: 1,
			x: Math.round(nose + gap + theirs.front)
		}
	};
};
const zoomFor = ({ need }, dots) => pullBack(need, dots);
// src/ui/motions.ts
const BITING = {
	off: 72,
	dy: 1,
	tilt: .08,
	head: .05,
	hx: 6
};
const BUTTING = {
	off: 78,
	dy: 3,
	tilt: .14,
	head: .95,
	hx: 12,
	hy: 13
};
const KICKING = {
	turn: 1,
	off: 56,
	tilt: .28,
	head: .05,
	hy: 6,
	tail: .75,
	rear: [
		-42,
		-40,
		1.45
	],
	rearFar: [
		-37,
		-34,
		1.35
	]
};
const STAMPED = {
	off: 46,
	dy: 8,
	tilt: .1,
	head: .25,
	hy: 5,
	paw: [16, 0],
	far: [10, 0]
};
const TOSSED = {
	off: 72,
	tilt: -.24,
	head: -.6,
	hx: 4,
	hy: -13,
	paw: [6, -16],
	far: [6, -10],
	jaw: .2
};
const FLYING = {
	tilt: -.2,
	paw: [16, -14],
	far: [18, -11],
	rear: [
		-13,
		-7,
		.7
	],
	rearFar: [
		-11,
		-5,
		.7
	]
};
const SHOUTING = {
	off: 6,
	tilt: .04,
	head: .02,
	hx: 10,
	hy: 2
};
const SNARLING = {
	off: 4,
	dy: 5,
	head: .2,
	hy: 11,
	hx: 6,
	jaw: .2,
	tail: .3
};
const STARING = {
	off: 9,
	tilt: .04,
	head: .16,
	hx: 9,
	hy: 7,
	glare: 1
};
const BEATING = {
	tilt: -.34,
	head: -.1,
	jaw: .4
};
const SPRAYING = {
	turn: 1,
	off: 34,
	tilt: .16,
	head: .1,
	tail: 1.1
};
const LOW = {
	off: 70,
	dy: 11,
	tilt: .16,
	head: .28,
	hx: 8,
	hy: 24,
	tail: .3
};
const AIMING = {
	head: .6,
	hy: 15,
	hx: 4,
	dy: 4,
	tilt: .06
};
const SHOVING = {
	head: .5,
	hy: 11,
	hx: 8,
	dy: 2,
	tilt: .09
};
const MOON = {
	head: -1.12,
	hy: -9,
	hx: -7,
	dy: 2,
	tilt: -.1,
	tail: -.25
};
const TOWERING = {
	tilt: -.52,
	head: .24,
	hx: 0,
	paw: [16, -62],
	far: [14, -54],
	glare: 1
};
const TEARING = {
	off: 62,
	tilt: -.06,
	dy: 4,
	head: .1,
	jaw: .75,
	glare: 1
};
const POUNCED = {
	off: 82,
	rise: 12,
	tilt: .12,
	paw: [22, -22],
	far: [18, -12],
	rear: [
		-8,
		-5,
		.4
	],
	rearFar: [
		-6,
		-4,
		.4
	],
	jaw: .5
};
const MOTIONS = {
	bite: {
		gesture: "bite",
		hit: 7,
		keys: [
			[0, {
				head: .24,
				hy: 15,
				hx: 8,
				jaw: .24,
				tilt: .05,
				dy: 2
			}],
			[3, {
				off: -9,
				dy: 5,
				tilt: .04,
				head: .28,
				hy: 17,
				hx: 4,
				jaw: .6
			}],
			[6, {
				...BITING,
				off: 66,
				jaw: .75
			}],
			[7, {
				...BITING,
				jaw: 0
			}],
			[9, BITING],
			[13, {}]
		]
	},
	snap: {
		gesture: "bite",
		hit: 7,
		keys: [
			[0, {
				head: .2,
				hy: 13,
				hx: 9,
				jaw: .26,
				tilt: .06,
				dy: 3
			}],
			[3, {
				off: -10,
				dy: 7,
				tilt: .05,
				head: .24,
				hy: 15,
				hx: 5,
				jaw: .55
			}],
			[6, {
				...BITING,
				off: 66,
				jaw: .7
			}],
			[7, {
				...BITING,
				jaw: .08
			}],
			[9, {
				...BITING,
				head: .4,
				hy: 7,
				jaw: .08
			}],
			[11, {
				...BITING,
				off: 66,
				head: -.2,
				hy: 1,
				jaw: .08
			}],
			[13, {
				...BITING,
				off: 58,
				head: .3,
				hy: 5,
				jaw: .08
			}],
			[17, {}]
		]
	},
	hamstring: {
		gesture: "bite",
		hit: 7,
		keys: [
			[0, {
				head: .3,
				hy: 22,
				hx: 6,
				jaw: .3,
				tilt: .12,
				dy: 8,
				tail: -.2
			}],
			[3, {
				off: -10,
				dy: 12,
				tilt: .1,
				head: .1,
				hy: 20,
				jaw: .75
			}],
			[6, {
				...LOW,
				off: 62,
				jaw: .75
			}],
			[7, {
				...LOW,
				jaw: 0
			}],
			[9, {
				...LOW,
				off: 60,
				head: .1,
				hx: 4,
				jaw: .05
			}],
			[11, {
				...LOW,
				off: 66,
				head: .5,
				jaw: .05
			}],
			[13, {
				...LOW,
				off: 52,
				head: .1,
				hx: 2,
				jaw: .05
			}],
			[17, {}]
		]
	},
	chomp: {
		gesture: "bite",
		hit: 8,
		keys: [
			[0, {
				head: -.06,
				hy: 6,
				hx: 6,
				jaw: .5,
				dy: 3
			}],
			[4, {
				off: -8,
				tilt: -.08,
				head: -.36,
				hy: -3,
				jaw: .95
			}],
			[7, {
				...BITING,
				head: -.16,
				jaw: .95
			}],
			[8, {
				...BITING,
				off: 76,
				head: .2,
				hy: 7,
				jaw: 0
			}],
			[11, {
				...BITING,
				off: 74,
				head: .2,
				hy: 7
			}],
			[16, {}]
		]
	},
	nip: {
		gesture: "bite",
		hit: 6,
		keys: [
			[0, {
				head: .12,
				hy: 8,
				hx: 9,
				jaw: .26,
				tilt: .03
			}],
			[3, {
				off: -6,
				tilt: .02,
				head: .15,
				hx: 3,
				hy: 9,
				jaw: .4
			}],
			[5, {
				off: 66,
				tilt: .06,
				head: .16,
				hx: 12,
				hy: 8,
				jaw: .42
			}],
			[6, {
				off: 70,
				tilt: .07,
				head: .22,
				hx: 12,
				hy: 9,
				jaw: 0
			}],
			[8, {
				off: 64,
				head: -.05,
				hx: 4,
				hy: 2
			}],
			[12, {}]
		]
	},
	swipe: {
		gesture: "claw",
		hit: 7,
		keys: [
			[0, {
				paw: [9, -21],
				tilt: -.07,
				off: -3
			}],
			[4, {
				off: -6,
				tilt: -.24,
				paw: [8, -44]
			}],
			[6, {
				off: 50,
				tilt: -.12,
				paw: [24, -34],
				jaw: .32
			}],
			[7, {
				off: 58,
				tilt: -.02,
				paw: [30, -18],
				jaw: .35
			}],
			[9, {
				off: 58,
				paw: [20, -2],
				jaw: .3
			}],
			[13, {}]
		]
	},
	flurry: {
		gesture: "claw",
		hit: 6,
		keys: [
			[0, {
				paw: [8, -19],
				tilt: -.1,
				dy: 2,
				tail: .3
			}],
			[3, {
				off: -4,
				tilt: -.22,
				paw: [6, -36],
				far: [2, -10]
			}],
			[5, {
				off: 54,
				tilt: -.14,
				paw: [25, -28],
				far: [6, -30],
				jaw: .3
			}],
			[6, {
				off: 58,
				tilt: -.1,
				paw: [28, -15],
				far: [8, -34],
				jaw: .32
			}],
			[8, {
				off: 62,
				tilt: -.1,
				paw: [10, -6],
				far: [27, -20],
				jaw: .32
			}],
			[10, {
				off: 62,
				tilt: -.14,
				paw: [26, -20],
				far: [10, -4],
				jaw: .3
			}],
			[15, {}]
		]
	},
	maul: {
		gesture: "claw",
		hit: 8,
		keys: [
			[0, {
				paw: [9, -26],
				far: [6, -14],
				tilt: -.17,
				off: -3
			}],
			[5, {
				off: -4,
				tilt: -.42,
				head: .15,
				paw: [14, -56],
				far: [12, -46],
				jaw: .45
			}],
			[7, {
				off: 48,
				tilt: -.3,
				head: .15,
				paw: [30, -46],
				far: [26, -38],
				jaw: .5
			}],
			[8, {
				off: 58,
				tilt: -.04,
				dy: 4,
				paw: [30, -14],
				far: [26, -10],
				jaw: .5
			}],
			[11, {
				off: 58,
				dy: 5,
				paw: [22, 0],
				far: [18, 0],
				jaw: .3
			}],
			[16, {}]
		]
	},
	rampage: {
		gesture: "claw",
		hit: 11,
		keys: [
			[0, {
				paw: [6, -30],
				far: [8, -20],
				tilt: -.24,
				head: .1,
				jaw: .3,
				glare: 1,
				off: -3
			}],
			[4, {
				...TOWERING,
				off: -4,
				jaw: .8
			}],
			[6, {
				...TOWERING,
				off: 2,
				hx: 3,
				jaw: .95,
				quake: .4
			}],
			[8, {
				...TOWERING,
				off: 14,
				jaw: .9,
				quake: .4
			}],
			[10, {
				...TOWERING,
				off: 54,
				tilt: -.34,
				paw: [32, -48],
				jaw: .9
			}],
			[11, {
				...TEARING,
				paw: [30, -10],
				far: [18, -52],
				quake: 1
			}],
			[13, {
				...TEARING,
				off: 66,
				paw: [12, 0],
				far: [30, -42]
			}],
			[14, {
				...TEARING,
				off: 72,
				paw: [6, 0],
				far: [28, -6],
				quake: 1
			}],
			[17, {
				...TEARING,
				off: 70,
				jaw: .5
			}],
			[22, {}]
		]
	},
	punch: {
		gesture: "slam",
		hit: 7,
		keys: [
			[0, {
				paw: [-6, -24],
				tilt: -.12,
				off: -5
			}],
			[4, {
				off: -10,
				tilt: -.2,
				paw: [-16, -38],
				head: .08
			}],
			[6, {
				off: 48,
				tilt: -.04,
				paw: [30, -46]
			}],
			[7, {
				off: 60,
				tilt: .05,
				paw: [48, -46],
				jaw: .3
			}],
			[9, {
				off: 60,
				tilt: .05,
				paw: [46, -44],
				jaw: .3
			}],
			[14, {}]
		]
	},
	buck: {
		gesture: "slam",
		hit: 7,
		keys: [
			[0, {
				turn: 1,
				head: .12,
				hy: 3,
				rear: [
					3,
					-12,
					.25
				]
			}],
			[3, {
				turn: 1,
				off: 20,
				dy: 4,
				tilt: .04,
				head: .25,
				hy: 6,
				rear: [
					9,
					-16,
					.3
				],
				rearFar: [
					7,
					-9,
					.2
				]
			}],
			[6, {
				...KICKING,
				off: 50,
				tilt: .24,
				rear: [
					-18,
					-34,
					.95
				],
				rearFar: [
					-15,
					-28,
					.85
				]
			}],
			[7, KICKING],
			[9, KICKING],
			[12, {
				turn: 1,
				off: 34,
				dy: 3
			}],
			[13, {
				off: 28,
				dy: 2
			}],
			[17, {}]
		]
	},
	chop: {
		gesture: "slam",
		hit: 7,
		keys: [
			[0, {
				paw: [10, -22],
				tilt: -.09,
				off: -3
			}],
			[4, {
				off: -5,
				tilt: -.34,
				head: .18,
				paw: [16, -50],
				far: [10, -36]
			}],
			[6, {
				off: 48,
				tilt: -.26,
				head: .15,
				paw: [30, -44],
				far: [22, -46]
			}],
			[7, {
				off: 58,
				tilt: -.14,
				head: .12,
				paw: [31, -20],
				far: [26, -44]
			}],
			[9, {
				off: 60,
				tilt: -.06,
				paw: [20, 0],
				far: [28, -18]
			}],
			[14, {}]
		]
	},
	stomp: {
		gesture: "slam",
		hit: 8,
		keys: [
			[0, {
				paw: [8, -30],
				tilt: -.1,
				head: .12,
				off: -3
			}],
			[4, {
				off: 12,
				tilt: -.36,
				head: .26,
				dy: -2,
				paw: [12, -62],
				far: [8, -44]
			}],
			[6, {
				off: 40,
				tilt: -.42,
				head: .32,
				dy: -3,
				paw: [18, -68],
				far: [12, -50]
			}],
			[8, {
				...STAMPED,
				quake: 1
			}],
			[9, {
				...STAMPED,
				dy: 4,
				quake: 1
			}],
			[11, {
				...STAMPED,
				quake: .5
			}],
			[13, STAMPED],
			[17, {}]
		]
	},
	slam: {
		gesture: "slam",
		hit: 8,
		keys: [
			[0, {
				dy: 9,
				head: .55,
				hy: 10,
				hx: -4,
				tilt: .06
			}],
			[4, {
				off: -14,
				dy: 8,
				tilt: .05,
				head: .35,
				hy: 7
			}],
			[7, {
				off: 68,
				dy: 3,
				tilt: .1,
				head: .42,
				hy: 7,
				hx: -5,
				tail: -.3
			}],
			[8, {
				off: 78,
				dy: 3,
				tilt: .1,
				head: .42,
				hy: 7,
				hx: -5,
				tail: -.3
			}],
			[10, {
				off: 74,
				dy: 3,
				tilt: .06,
				head: .35,
				hy: 6,
				hx: -4
			}],
			[14, {}]
		]
	},
	butt: {
		gesture: "slam",
		hit: 8,
		keys: [
			[0, {
				dy: 6,
				head: .72,
				hy: 13,
				hx: 2,
				tilt: .09,
				off: -3
			}],
			[4, {
				off: -15,
				dy: 7,
				tilt: .06,
				head: .86,
				hx: -4,
				hy: 13,
				paw: [-7, -8]
			}],
			[7, {
				...BUTTING,
				off: 64,
				head: .8
			}],
			[8, BUTTING],
			[9, {
				...BUTTING,
				off: 80
			}],
			[11, {
				off: 62,
				dy: 3,
				head: .35,
				hx: 2,
				hy: 4
			}],
			[15, {}]
		]
	},
	crash: {
		gesture: "slam",
		hit: 8,
		keys: [
			[0, {
				dy: 9,
				tilt: -.06,
				head: .22,
				hx: -9,
				hy: 4,
				off: -5
			}],
			[4, {
				off: -12,
				dy: 13,
				tilt: -.09,
				head: .26,
				hx: -11,
				hy: 5
			}],
			[7, {
				off: 64,
				tilt: -.28,
				head: .05,
				hx: -13,
				paw: [2, -32],
				far: [9, -25]
			}],
			[8, {
				off: 80,
				tilt: -.1,
				dy: 3,
				head: -.2,
				hx: -16,
				hy: -3,
				paw: [-2, -18],
				far: [4, -14]
			}],
			[10, {
				off: 76,
				dy: 5,
				head: -.1,
				hx: -10
			}],
			[15, {}]
		]
	},
	pounce: {
		gesture: "slam",
		hit: 8,
		keys: [
			[0, {
				dy: 11,
				head: .08,
				hy: 8,
				tail: .4,
				off: -4
			}],
			[3, {
				off: -10,
				dy: 13,
				head: .05,
				hy: 9,
				tail: .5
			}],
			[5, {
				...FLYING,
				off: 30,
				rise: 24
			}],
			[7, {
				...FLYING,
				off: 66,
				rise: 17,
				tilt: .04,
				jaw: .35
			}],
			[8, {
				off: 80,
				rise: 5,
				tilt: .14,
				paw: [14, -8],
				far: [16, -6],
				rear: [
					-8,
					-5,
					.4
				],
				rearFar: [
					-6,
					-4,
					.4
				],
				jaw: .4
			}],
			[10, {
				off: 74,
				dy: 7,
				hy: 4
			}],
			[15, {}]
		]
	},
	vanish: {
		gesture: "claw",
		hit: 10,
		keys: [
			[0, {
				dy: 10,
				head: .08,
				hy: 8,
				glare: 1,
				fade: .3
			}],
			[5, {
				dy: 12,
				head: .08,
				hy: 9,
				glare: 1,
				fade: 1
			}],
			[7, {
				...POUNCED,
				off: 66,
				rise: 26,
				fade: 1
			}],
			[9, {
				...POUNCED,
				rise: 18,
				fade: .2
			}],
			[10, POUNCED],
			[11, {
				...POUNCED,
				rise: 6,
				paw: [26, -6]
			}],
			[14, {
				off: 78,
				dy: 8,
				hy: 5,
				fade: 1
			}],
			[16, {
				dy: 8,
				hy: 5,
				fade: 1
			}],
			[21, {}]
		]
	},
	rump: {
		gesture: "slam",
		hit: 8,
		keys: [
			[0, {
				turn: 1,
				dy: 6,
				head: .18,
				hy: 4,
				tail: .3
			}],
			[4, {
				turn: 1,
				off: -8,
				dy: 9,
				head: .25,
				hy: 5
			}],
			[7, {
				turn: 1,
				off: 66,
				dy: 2,
				tilt: .1,
				tail: .5
			}],
			[8, {
				turn: 1,
				off: 78,
				dy: 2,
				tilt: .12,
				tail: .5
			}],
			[11, {
				turn: 1,
				off: 50,
				dy: 3
			}],
			[12, {
				off: 44,
				dy: 3
			}],
			[16, {}]
		]
	},
	hook: {
		gesture: "slam",
		hit: 8,
		keys: [
			[0, {
				head: .68,
				hy: 14,
				hx: 2,
				dy: 4,
				tilt: .07,
				paw: [-7, -7],
				tail: .6
			}],
			[2, {
				head: .74,
				hy: 15,
				dy: 5,
				tilt: .08,
				off: -7,
				paw: [-15, -2],
				tail: .7
			}],
			[4, {
				head: .78,
				hy: 16,
				dy: 5,
				tilt: .08,
				off: -13,
				paw: [-4, -8],
				tail: .7
			}],
			[7, {
				off: 62,
				head: .8,
				hx: 7,
				hy: 15,
				dy: 3,
				tilt: .12
			}],
			[8, {
				...TOSSED,
				off: 70,
				head: -.2,
				hy: 0,
				tilt: -.06
			}],
			[9, TOSSED],
			[12, TOSSED],
			[17, {}]
		]
	},
	charge: {
		gesture: "slam",
		hit: 12,
		keys: [
			[0, {
				head: .42,
				hy: 12,
				hx: 4,
				dy: 3,
				tilt: .05,
				paw: [8, -14]
			}],
			[2, {
				...AIMING,
				off: -6,
				paw: [-10, -1]
			}],
			[4, {
				...AIMING,
				off: -10,
				paw: [8, -14]
			}],
			[6, {
				...AIMING,
				off: -16,
				paw: [-10, -1]
			}],
			[8, {
				...AIMING,
				off: 6,
				rise: 5,
				paw: [18, -14],
				far: [14, -18],
				rear: [
					-14,
					-8,
					.5
				],
				rearFar: [
					-10,
					-5,
					.4
				]
			}],
			[10, {
				...AIMING,
				off: 38,
				rise: 1,
				paw: [-12, -7],
				far: [-16, -10],
				rear: [14, -5],
				rearFar: [18, -8]
			}],
			[12, {
				...SHOVING,
				off: 78,
				rise: 3,
				paw: [16, -9],
				far: [12, -14],
				rear: [
					-14,
					-6,
					.5
				],
				rearFar: [
					-10,
					-4,
					.4
				],
				quake: 1
			}],
			[14, {
				...SHOVING,
				off: 90,
				tilt: -.02,
				paw: [-6, 0],
				rear: [8, 0]
			}],
			[16, {
				...SHOVING,
				off: 84,
				head: .3,
				hy: 4
			}],
			[22, {}]
		]
	},
	beat: {
		gesture: "howl",
		hit: 6,
		keys: [
			[0, {
				tilt: -.16,
				paw: [-4, -24],
				jaw: .1
			}],
			[3, {
				...BEATING,
				paw: [-2, -42],
				far: [12, -30]
			}],
			[5, {
				...BEATING,
				paw: [10, -30],
				far: [2, -44]
			}],
			[7, {
				...BEATING,
				paw: [-2, -42],
				far: [12, -30]
			}],
			[9, {
				...BEATING,
				paw: [10, -30],
				far: [2, -44]
			}],
			[11, {
				...BEATING,
				paw: [-2, -42],
				far: [12, -30]
			}],
			[16, {}]
		]
	},
	spray: {
		gesture: "howl",
		hit: 6,
		keys: [
			[0, {
				turn: 1,
				tail: .75,
				tilt: .06,
				paw: [2, -5]
			}],
			[3, {
				turn: 1,
				off: 8,
				tail: .5,
				dy: 5
			}],
			[6, SPRAYING],
			[10, {
				...SPRAYING,
				tail: 1
			}],
			[12, {
				turn: 1,
				off: 20
			}],
			[13, { off: 16 }],
			[16, {}]
		]
	},
	howl: {
		gesture: "howl",
		hit: 6,
		keys: [
			[0, {
				head: -.42,
				hy: -5,
				jaw: .12
			}],
			[4, {
				head: -.68,
				hy: -6,
				jaw: .5,
				tilt: -.07
			}],
			[8, {
				head: -.62,
				hy: -5,
				jaw: .44,
				tilt: -.07
			}],
			[13, {
				head: -.7,
				hy: -6,
				jaw: .5,
				tilt: -.07
			}],
			[17, {}]
		]
	},
	moonsong: {
		gesture: "howl",
		hit: 8,
		keys: [
			[0, {
				head: -.55,
				hy: -5,
				hx: -3,
				jaw: .06,
				tilt: -.05
			}],
			[4, {
				head: -.8,
				hy: -7,
				hx: -5,
				dy: 1,
				jaw: .1,
				tilt: -.08,
				tail: -.15
			}],
			[7, {
				...MOON,
				jaw: .2
			}],
			[11, {
				...MOON,
				head: -1.2,
				jaw: .23
			}],
			[14, {
				...MOON,
				head: -1.1,
				jaw: .18
			}],
			[17, {
				...MOON,
				head: -1.2,
				jaw: .23
			}],
			[20, {
				...MOON,
				head: -1.05,
				jaw: .12
			}],
			[25, {}]
		]
	},
	roar: {
		gesture: "howl",
		hit: 6,
		keys: [
			[0, {
				head: -.18,
				hy: -4,
				hx: -6,
				jaw: .1,
				tilt: -.07
			}],
			[4, {
				off: -5,
				head: -.28,
				hy: -5,
				hx: -9,
				jaw: .2,
				tilt: -.1
			}],
			[6, {
				...SHOUTING,
				jaw: .85
			}],
			[8, {
				...SHOUTING,
				hx: 8,
				jaw: .72
			}],
			[10, {
				...SHOUTING,
				hx: 11,
				jaw: .88
			}],
			[12, {
				...SHOUTING,
				hx: 8,
				jaw: .72
			}],
			[17, {}]
		]
	},
	growl: {
		gesture: "howl",
		hit: 6,
		keys: [
			[0, {
				dy: 5,
				head: .24,
				hy: 6,
				hx: -5,
				jaw: .12,
				tail: .35
			}],
			[4, SNARLING],
			[6, {
				...SNARLING,
				hx: 8,
				jaw: .26
			}],
			[7, SNARLING],
			[8, {
				...SNARLING,
				hx: 8,
				jaw: .26
			}],
			[9, SNARLING],
			[10, {
				...SNARLING,
				hx: 8,
				jaw: .26
			}],
			[12, SNARLING],
			[16, {}]
		]
	},
	glare: {
		gesture: "howl",
		hit: 6,
		keys: [
			[0, {
				head: .12,
				hx: -5,
				tilt: -.03,
				glare: 1
			}],
			[5, STARING],
			[14, STARING],
			[18, {}]
		]
	},
	guard: {
		gesture: "guard",
		hit: 3,
		keys: [
			[0, {
				off: -13,
				dy: 6,
				head: .12,
				hx: -8,
				hy: 5,
				tail: -.35
			}],
			[3, {
				off: -6,
				dy: 9,
				head: .28,
				hx: -7,
				hy: 7
			}],
			[11, {
				off: -6,
				dy: 9,
				head: .28,
				hx: -7,
				hy: 7
			}],
			[15, {}]
		]
	}
};
const motion = (name) => MOTIONS[name];
const lengthOf = (name) => motion(name).keys.at(-1)?.[0] ?? 0;
const all = (name, ...ids) => Object.fromEntries(ids.map((id) => [id, name]));
const BITES = {
	...all("snap", "dog", "wolf", "hyena", "arcticfox", "wolverine", "honeybadger", "opossum"),
	...all("chomp", "hippo", "daeodon", "smilodon", "gigantopithecus", "gorilla", "mammoth", "elephant"),
	...all("nip", "horse", "zebra", "goat", "bull", "bighorn", "moose", "irishelk", "giraffe", "camel", "sable", "bison", "buffalo", "muskox", "hare", "capybara", "rhino", "porcupine", "megatherium", "anteater", "armadillo")
};
const LEGS = {
	...all("chop", "goat", "bighorn", "moose", "irishelk", "sable", "boar", "pig", "capybara"),
	...all("flurry", "cat", "lynx", "wolverine", "honeybadger", "opossum", "spidermonkey", "skunk"),
	...all("maul", "grizzly", "polarbear", "megatherium", "anteater")
};
const LEG_MOVES = {
	claw: "swipe",
	kick: "buck",
	stomp: "stomp",
	punch: "punch"
};
const BODIES = {
	...all("butt", "cat", "goat", "bighorn", "muskox", "boar", "bison", "buffalo", "rhino", "sable", "armadillo", "irishelk"),
	...all("crash", "horse", "zebra", "giraffe", "camel", "moose", "grizzly", "polarbear", "gorilla", "gigantopithecus", "elephant", "mammoth", "hippo", "megatherium"),
	...all("pounce", "lynx", "cougar", "cheetah", "snowleopard", "tiger", "arcticfox", "hare", "spidermonkey", "opossum"),
	...all("rump", "porcupine", "wombat")
};
const SPECIALS = {
	...all("charge", "moose"),
	...all("hook", "bull", "irishelk", "boar", "rhino", "sable", "mammoth", "elephant", "giraffe"),
	...all("chomp", "smilodon", "hyena", "daeodon", "hippo"),
	...all("hamstring", "wolf"),
	...all("spray", "skunk"),
	...all("beat", "gorilla"),
	...all("roar", "lion"),
	...all("butt", "bighorn", "armadillo"),
	...all("crash", "bison"),
	...all("stomp", "polarbear"),
	...all("rampage", "grizzly"),
	...all("vanish", "lynx"),
	...all("maul", "megatherium", "anteater", "gigantopithecus"),
	...all("pounce", "cougar", "cheetah", "arcticfox", "snowleopard"),
	...all("rump", "spidermonkey")
};
const BY_PART = {
	head: "bite",
	legs: "swipe",
	body: "slam",
	tail: "rump"
};
const trick = (id) => {
	const { special } = species(id);
	return SPECIALS[id] ?? (special.kind === "move" ? BY_PART[special.move.part] : "slam");
};
const motionOf = (creature, id) => {
	const { genome: { head, legs, body, special } } = creature;
	if (id === "leg" && growthOf$1(creature) > 1.3) return "stomp";
	return {
		bite: BITES[head] ?? "bite",
		leg: LEGS[legs] ?? LEG_MOVES[species(legs).legs],
		body: BODIES[body] ?? "slam",
		call: head === "wolf" ? "moonsong" : species(head).call,
		special: trick(special),
		guard: "guard"
	}[id];
};
// src/ui/motion.ts
const HURT = {
	off: -8,
	tilt: -.07,
	head: -.2,
	jaw: .35
};
const WEARY = {
	dy: 3,
	head: .16,
	hy: 3
};
const AMOUNTS = [
	"off",
	"rise",
	"dy",
	"tilt",
	"head",
	"hx",
	"hy",
	"jaw",
	"tail",
	"turn",
	"glare",
	"quake",
	"fade"
];
const LIMBS = [
	"paw",
	"far",
	"rear",
	"rearFar"
];
const ease = (t) => t * t * (3 - 2 * t);
const blend = (from, to, t) => {
	const mix = (a = 0, b = 0) => a + (b - a) * t;
	return {
		...Object.fromEntries(AMOUNTS.map((name) => [name, mix(from[name], to[name])])),
		...Object.fromEntries(LIMBS.map((name) => [name, [
			0,
			1,
			2
		].map((i) => mix(from[name]?.[i], to[name]?.[i]))]))
	};
};
const keyPose = (name, t) => {
	const { keys } = motion(name);
	const next = keys.findIndex(([frame]) => frame > t);
	const [[start, from], [end, to]] = [keys[next - 1] ?? [0, {}], keys[next] ?? [1, {}]];
	return next < 0 ? {} : blend(from, to, ease((t - start) / (end - start)));
};
const changeFor = (doing) => {
	switch (doing.kind) {
		case "waiting":
		case "fallen": return {};
		case "threatening": return keyPose(doing.motion, 0);
		case "acting": return doing.t < lengthOf(doing.motion) ? keyPose(doing.motion, doing.t) : {};
		case "leaving": return {
			off: -14 * doing.t,
			dy: -2 * (doing.t % 2)
		};
		case "hurt": return HURT;
	}
};
const poseFor = (doing, hp, tick, phase) => {
	const breath = Math.sin(tick * .42 + phase);
	const main = changeFor(doing);
	const changes = [
		main,
		hp < .3 ? WEARY : {},
		{
			dy: Number(breath > .3),
			hy: Number(breath <= -.2),
			tail: Math.sin(tick * .3 + phase) * .12
		}
	];
	const sum = (key) => changes.reduce((total, change) => total + (change[key] ?? 0), 0);
	const reach = (limb) => [
		main[limb]?.[0] ?? 0,
		main[limb]?.[1] ?? 0,
		main[limb]?.[2] ?? 0
	];
	return {
		tick,
		off: sum("off"),
		rise: sum("rise"),
		dy: sum("dy"),
		tilt: sum("tilt"),
		head: sum("head"),
		hx: sum("hx"),
		hy: sum("hy"),
		jaw: sum("jaw"),
		tail: sum("tail"),
		paw: reach("paw"),
		far: reach("far"),
		rear: reach("rear"),
		rearFar: reach("rearFar"),
		turned: sum("turn") >= .5,
		glare: sum("glare") >= .5,
		quake: sum("quake"),
		fade: sum("fade"),
		blink: doing.kind === "hurt" || (tick + phase) % 47 < 2
	};
};
// src/ui/page.ts
const UNDECIDED = {
	aim: "body",
	focus: false,
	compare: false,
	bragging: 0,
	parents: ["dog", "dog"],
	build: 0,
	leaf: null,
	desk: "shut"
};
const act = (action) => action === void 0 ? null : {
	kind: "act",
	action
};
const PLAIN = {
	note: "",
	pips: [0, 0],
	hint: "",
	effects: [],
	kills: [0, 0],
	move: null,
	place: null,
	cover: null,
	level: 0
};
const readOut = ({ title, note, level, effects, kills: [made, all] }) => [
	title,
	level > 0 ? `level ${level}` : "",
	note,
	...effects.map(({ word }) => word),
	all > 0 ? `${all - made} more to level ${level + 1}` : ""
].filter((words) => words !== "").join(", ");
const cards = (list) => {
	const pitch = list.length > 5 ? 41 : 46;
	return list.map((text, i) => {
		const card = {
			...PLAIN,
			...text
		};
		return {
			...card,
			kind: "card",
			box: [
				5,
				22 + i * pitch,
				93,
				pitch - 5
			],
			on: false,
			label: readOut(card)
		};
	});
};
const PLAIN_CHIP = {
	icon: null,
	note: "",
	price: "",
	on: false,
	meter: -1,
	hint: "",
	kin: "plain",
	left: null,
	gene: null,
	cover: null,
	origin: null,
	wound: null
};
const chip = (box, text) => {
	const all = {
		...PLAIN_CHIP,
		...text
	};
	return {
		...all,
		kind: "chip",
		box,
		label: text.label ?? [
			all.title,
			all.note,
			all.price
		].filter((words) => words !== "").join(", ")
	};
};
const placeName = (id, mutated) => (mutated ? area(id).mutated : area(id).name).replaceAll(/\b[a-z]/g, (letter) => letter.toUpperCase());
const isMutated = ({ at, run, hunt }) => run.beaten[hunt.area] - Number(at === "spoils" && hunt.step === hunt.foes.length - 1) > 0;
const whereabouts = (scene) => {
	const { hunt } = scene;
	const bad = isMutated(scene);
	return {
		step: hunt.step + 1,
		place: placeName(hunt.area, bad),
		scene: `${bad ? "mutated" : "wild"} ${hunt.area}`
	};
};
// src/rules/game.ts
const wins = (run) => AREA_IDS.map((id) => run.beaten[id]);
const roundOf = (run) => Math.min(...wins(run));
const levelIn = (run) => Math.min(6, 1 + areasBeaten(run));
const isBoss = (hunt) => hunt.step === hunt.foes.length - 1;
const mutationCost = (self) => RULES.mutate[self.creature.mutations.length] ?? 1e400;
const labOptions = (parents, mixing) => [...parents.map(purebred), ...(mixing ? parents : []).flatMap((a, i) => parents.slice(i + 1).flatMap((b) => builds(a, b)))].map((genome) => ({
	do: "born",
	genome
}));
const mapOptions = ({ run, self }) => {
	const open = AREA_IDS.filter((id) => run.beaten[id] === roundOf(run));
	const worn = self.hp < 1 || PARTS.some((part) => self.parts[part] < 1);
	return [
		...open.map((id) => ({
			do: "hunt",
			area: id
		})),
		...worn && run.dna >= RULES.heal.cost ? [{ do: "heal" }] : [],
		...(run.dna >= mutationCost(self) ? run.offer : []).map((id) => ({
			do: "mutate",
			id
		}))
	];
};
const fightPlans = ({ you }) => {
	const aims = you.status.blind > 0 ? ["body"] : PARTS;
	return usable(you).flatMap((move) => ((moveOf(you.creature, move)?.power ?? 0) === 0 ? ["body"] : aims).flatMap((aim) => [{
		move,
		aim,
		focus: false
	}, {
		move,
		aim,
		focus: true
	}])).filter(({ focus }) => !focus || canFocus(you));
};
const fightOptions = (fight) => [...fightPlans(fight).map((plan) => ({
	do: "turn",
	plan
})), { do: "flee" }];
const spoilsOptions = ({ gifts, hunt }) => gifts.length > 0 ? gifts.map((id) => ({
	do: "inherit",
	id
})) : [
	{ do: "lick" },
	{ do: "feast" },
	{ do: "stalk" },
	...isBoss(hunt) ? [] : [{ do: "leave" }]
];
const options = (game) => {
	const { scene } = game;
	switch (scene.at) {
		case "lab": return labOptions(scene.parents, game.mixing);
		case "map": return mapOptions(scene);
		case "fight": return fightOptions(scene.fight);
		case "spoils": return spoilsOptions(scene);
		case "won": return [{ do: "again" }];
	}
};
const areasBeaten = (run) => wins(run).reduce((a, b) => a + b, 0);
// src/ui/points.ts
const points = (hp) => Math.ceil(hp * 100 - 1e-6);
// src/ui/facts.ts
const HARMS = {
	bleed: "bleeds",
	poison: "poisons",
	stun: "stuns",
	blind: "blinds",
	fear: "frightens",
	rage: "enrages"
};
const KNOBS = [
	{
		short: "goes first",
		when: ({ haste }) => haste === 1,
		words: () => "goes first"
	},
	{
		short: "goes last",
		when: ({ haste }) => haste < 0,
		words: () => "goes last"
	},
	{
		short: "can't be hit",
		when: ({ stance }) => stance === "hidden",
		words: () => "nothing can hit you this turn"
	},
	{
		short: "guards too",
		when: ({ stance }) => stance === "covered",
		words: () => "guards too"
	},
	{
		short: "breaks guard",
		when: ({ breach }) => breach > 0,
		words: () => "ignores guard"
	},
	{
		short: "never misses",
		when: ({ sure }) => sure > 0,
		words: () => "never misses"
	},
	{
		short: "hurts legs",
		when: ({ splash }) => splash !== void 0,
		words: ({ splash = "" }) => `also hurts the ${splash}`
	},
	{
		short: "pierces",
		when: ({ raw }) => raw > 0,
		words: ({ raw }) => raw < 1 ? "cuts through defense" : "ignores defense"
	},
	{
		short: "breaks parts",
		when: ({ maim }) => maim > 0,
		words: () => "breaks parts"
	},
	{
		short: "tears wounds",
		when: ({ opening }) => opening > 0,
		words: () => "worse on a hurt part"
	},
	{
		short: "finishes",
		when: ({ finish }) => finish > 0,
		words: () => "harder on a weak enemy"
	},
	{
		short: "best healthy",
		when: ({ healthy }) => healthy > 0,
		words: () => "stronger while healthy"
	},
	{
		short: "best full",
		when: ({ surge }) => surge > 0,
		words: () => "monstrous at full charge"
	},
	{
		short: "drains",
		when: ({ drain }) => drain > 0,
		words: ({ drain }) => `its moves lose ${drain} charge`
	}
];
const shifts = ({ you, foe }, { sap, lift }, times) => [[
	foe,
	sap,
	"its"
], [
	you,
	lift,
	"your"
]].flatMap(([who, by, whose]) => {
	const after = structuredClone(who);
	shift(after, by, times);
	return STATS.filter((stat) => by[stat] !== void 0).map((stat) => {
		const moved = after.mods[stat] - who.mods[stat];
		return {
			short: pushed(moved, stat),
			words: `${whose} ${stat} ${moved === 0 ? `can't go ${(by[stat] ?? 0) < 0 ? "lower" : "higher"}` : signed(moved)}`
		};
	});
});
const factsOf = (duel, id) => {
	const { creature } = duel.you;
	const move = moveOf(creature, id);
	if (move === null || id === "guard") return [];
	return [
		...inflicts(creature, id).map((status) => ({
			short: HARMS[status],
			status,
			words: `${HARMS[status]} at ${RULES.ripe[status]} charge`
		})),
		...move.self === void 0 ? [] : [{
			short: `you ${move.self}`,
			words: `then you ${move.self}`
		}],
		...KNOBS.filter(({ when }) => when(move)).map(({ short, words }) => ({
			short,
			words: words(move)
		})),
		...shifts(duel, move, id === "call" ? 1 + perk(creature, "loudmouth") : 1)
	];
};
const CALLED = {
	howl: "your blows get stronger",
	growl: "its blows get weaker",
	glare: "it gets slower and easier to hit",
	roar: "it takes more damage"
};
const plainly = (creature, id, facts) => {
	const { special } = species(creature.genome.special);
	const [first] = inflicts(creature, id);
	if (id === "special") return special.text + (first === void 0 ? "" : ` (needs ${RULES.ripe[first]} charge)`);
	if (id === "guard") return "goes first; stops attacks of its charge or less for 1 focus; halves the rest, no focus";
	const call = id === "call" ? CALLED[moveOf(creature, id)?.name ?? ""] : void 0;
	const said = [...facts.map(({ words }) => words).slice(0, 3), ...call === void 0 ? [] : [call]];
	return said.length === 0 ? "your hardest basic hit" : said.join(", ");
};
const levelShown = (creature, id) => (moveOf(creature, id)?.power ?? 0) > 0 ? levelOf(creature, id) : 0;
const hintFor = (duel, id) => plainly(duel.you.creature, id, factsOf(duel, id));
const killsFor = (creature, id) => {
	const level = levelShown(creature, id);
	const goal = RULES.kills[level - 1];
	const from = RULES.kills[level - 2] ?? 0;
	return goal === void 0 ? [0, 0] : [creature.xp[id] - from, goal - from];
};
const AVERAGE = (RULES.base + 3) * RULES.tough.prey;
const powerOf = (you, id, focus) => {
	const move = moveOf(you.creature, id);
	if (move === null || move.power === 0) return "";
	const dream = structuredClone(you);
	if (focus) concentrate(dream, id);
	return String(points(might(dream, id, move) / AVERAGE));
};
const effectsFor = (duel, id) => factsOf(duel, id).map(({ short, status }) => ({
	word: short,
	status: status ?? null,
	needs: status === void 0 ? 0 : RULES.ripe[status]
}));
// src/ui/moods.ts
const TURN = 18;
const shownMoods = (status, tick) => {
	const active = STATUSES.filter((name) => status[name] > 0);
	return active.length < 3 ? active : active.filter((_, i) => i === Math.floor(tick / TURN) % active.length);
};
// src/ui/duel.ts
const MOVE_ICONS = [
	"bite",
	"leg",
	"body",
	"call",
	"special",
	"guard"
];
const planFor = (id, { aim, focus }, { you }) => {
	return {
		move: id,
		aim: id === "guard" || (moveOf(you.creature, id)?.power ?? 0) === 0 || you.status.blind > 0 ? "body" : aim,
		focus: focus && canFocus(you)
	};
};
const focused = (you, id) => {
	const dream = structuredClone(you);
	concentrate(dream, id);
	return dream.charge[id];
};
const RAGING = {
	word: "raging",
	status: null,
	needs: 0
};
const moveCard = (allowed, fight, choice, id) => {
	const { you } = fight;
	const move = moveOf(you.creature, id);
	const plan = planFor(id, choice, fight);
	const action = allowed.find((each) => each.do === "turn" && each.plan.move === id && each.plan.aim === plan.aim && each.plan.focus === plan.focus);
	const charge = you.charge[id];
	const extra = plan.focus ? focused(you, id) - charge : 0;
	return {
		icon: id,
		cover: id === "guard" ? "guard" : null,
		title: move?.name ?? id,
		note: powerOf(you, id, plan.focus),
		pips: [
			charge,
			RULES.full,
			extra
		],
		press: act(action),
		level: levelShown(you.creature, id),
		effects: id === "guard" && you.status.rage > 0 ? [RAGING] : effectsFor(fight, id),
		kills: killsFor(you.creature, id),
		move: id,
		hint: hintFor(fight, id)
	};
};
const mannerOf = ({ foe, intent: { shown } }) => isCalm(foe) ? {
	doing: { kind: "waiting" },
	words: "just sitting there"
} : {
	doing: {
		kind: "threatening",
		motion: motionOf(foe.creature, shown)
	},
	words: TELLS[shown]
};
const ROOM = {
	least: 9,
	most: 26
};
const aimBoxes = ({ foe: { x, reach } }, zoom, turned) => {
	const across = (part) => turned ? x - pivot(reach, 1) + reach.spots[part][0] : x - reach.spots[part][0];
	const at = (part) => toScreen([across(part), WORLD.floor - reach.spots[part][1]], zoom);
	const box = (part) => {
		const [cx, cy] = at(part);
		const nearest = Math.min(...PARTS.filter((other) => other !== part).map((other) => Math.max(Math.abs(at(other)[0] - cx), Math.abs(at(other)[1] - cy))));
		const half = Math.max(ROOM.least, Math.min(ROOM.most, nearest / 2));
		const left = Math.min(FIELD.x + FIELD.w - half * 2, Math.max(FIELD.x, cx - half));
		return [
			Math.round(left),
			Math.round(Math.max(62, cy - half)),
			Math.round(half * 2),
			Math.round(half * 2)
		];
	};
	return {
		head: box("head"),
		body: box("body"),
		legs: box("legs"),
		tail: box("tail")
	};
};
const focusLeft = ({ creature, focus }) => {
	if (perk(creature, "blood focus") > 0) return {
		label: "focus",
		hint: "full charge, paid in blood"
	};
	const lasts = perk(creature, "good boy") > 0 ? "full again after every fight" : "has to last the whole area";
	return {
		left: [focus, RULES.focus],
		label: `focus, ${focus} of ${RULES.focus} left`,
		hint: `two more charge, one on guard - ${lasts}`
	};
};
const controls = (game, { you, foe }, choice, boxes) => [
	chip([
		110,
		246,
		62,
		20
	], {
		title: "focus",
		on: choice.focus && canFocus(you),
		press: canFocus(you) ? { kind: "focus" } : null,
		...focusLeft(you)
	}),
	chip([
		175,
		246,
		58,
		20
	], {
		title: "flee",
		cover: { leaving: you },
		hint: perk(you.creature, "bolt") > 0 ? "no parting hit for this one" : "it gets one free hit",
		press: act(options(game).find((action) => action.do === "flee"))
	}),
	...PARTS.map((part, i) => chip([
		298 + i * 44,
		250,
		42,
		16
	], {
		title: part,
		on: choice.aim === part,
		meter: part === "body" ? foe.hp : foe.parts[part],
		press: {
			kind: "aim",
			part
		}
	})),
	...PARTS.map((part) => ({
		kind: "spot",
		box: boxes[part],
		label: `aim at its ${part}`,
		hint: "",
		press: {
			kind: "aim",
			part
		},
		on: choice.aim === part
	}))
];
const signs = (x, fighter) => [...standsOf(fighter.creature, fighter.rank) === 0 ? [] : [{
	box: [
		x + 114,
		25,
		15,
		12
	],
	hint: "last stand: survives one killing blow"
}], ...tagsOf(fighter, x)].map(({ box, hint }) => ({
	kind: "spot",
	box,
	label: "",
	hint,
	press: null,
	on: false
}));
const STILL = /* @__PURE__ */ new Set(["waiting", "threatening"]);
const NIGHT = {
	you: {
		colour: [
			70,
			20,
			26
		],
		amount: .55
	},
	foe: {
		colour: [
			12,
			7,
			16
		],
		amount: .96
	}
};
const tremble = (fear, { doing, calm, tick }) => Number(fear > 0 && doing === null && !calm && tick % 4 === 0);
const beastsIn = (fight, { stand, doing, marks, glint, dark = 0 }, showing) => ["you", "foe"].map((side) => {
	const { x, growth } = stand[side];
	const { tick, flash } = showing;
	const { creature, hp, status } = fight[side];
	return {
		x: x + tremble(status.fear, showing),
		growth,
		creature,
		broken: woundsOf(fight[side]),
		lunge: stand.lunge,
		flip: side === "foe",
		flash: flash === side,
		stage: poseFor(doing[side], hp, tick, side === "you" ? 3 : 8),
		mark: marks[side],
		glint: glint && side === "foe",
		down: doing[side].kind === "fallen",
		moods: dark === 0 && STILL.has(doing[side].kind) ? shownMoods(status, tick) : [],
		shade: dark > 0 ? {
			...NIGHT[side],
			amount: NIGHT[side].amount * dark
		} : null
	};
});
const seesAim = ({ you, foe }) => statOf(you.creature, "senses") >= statOf(foe.creature, "senses");
const fightPage = (game, scene, choice, showing) => {
	const { run, fight } = scene;
	const { you, foe, intent } = fight;
	const { caption } = showing;
	const idle = showing.doing === null;
	const manner = mannerOf(fight);
	const stand = standFor(fight);
	const zoom = zoomFor(stand, showing.dots);
	const cast = {
		stand,
		doing: showing.doing ?? {
			you: { kind: "waiting" },
			foe: manner.doing
		},
		marks: {
			you: idle && seesAim(fight) ? intent.aim : null,
			foe: idle ? choice.aim : null
		},
		glint: idle && intent.shown !== intent.move
	};
	const list = MOVE_ICONS.filter((id) => movesOf(you.creature).includes(id)).map((id) => moveCard(idle ? options(game) : [], fight, choice, id));
	const boxes = aimBoxes(stand, zoom, poseFor(manner.doing, 1, 0, 0).turned);
	return {
		...whereabouts(scene),
		zoom,
		beasts: beastsIn(fight, cast, showing),
		alt: `${nameOf(foe.creature.genome)}, ${manner.words}. You have ${points(you.hp)} health, it has ${points(foe.hp)}. ${caption}`,
		widgets: [
			...cards(list),
			{
				kind: "plate",
				x: 118,
				fighter: you,
				level: levelIn(run)
			},
			{
				kind: "plate",
				x: 336,
				fighter: foe,
				level: levelIn(run)
			},
			chip([
				280,
				26,
				26,
				20
			], {
				title: "",
				icon: "compare",
				label: "",
				hint: "compare stats",
				on: choice.compare,
				press: { kind: "compare" }
			}),
			...signs(118, you),
			...signs(336, foe),
			...choice.compare && idle ? [{
				kind: "chart",
				x: 292,
				y: 93,
				animals: [you, foe]
			}] : [],
			{
				kind: "words",
				x: 292,
				y: 230,
				words: caption
			},
			...idle ? controls(game, fight, choice, boxes) : []
		]
	};
};
export { FEAST, LICK, Pen, SHEET, UNDECIDED, born, cards, chip, coverOf, draw, effectsFor, feast, fightPage, fighter, geneOf, lick, motion, motionOf, moveOf, paint, poseFor, powerOf, purebred, reachOf, sceneryOf };
