"use client"

import React, { useEffect, useState, useRef } from "react"
import { Stage, Layer, Image as KonvaImage} from "react-konva"
import useImage from "use-image"

interface BoardItem {
    type: string;
    width: number;
    height: number;
    x: number;
    y: number;
}

interface MapProps {
    name: string;
    image: string;
}

export default function MapBoard({ boardItems, setBoardItems, selectedMap, removeBoardItem }: { boardItems: BoardItem[]; setBoardItems: React.Dispatch<React.SetStateAction<BoardItem[]>>; selectedMap: MapProps; removeBoardItem: (index: number) => void }) {
    const [mapImage] = useImage(selectedMap.image);
    const boardWidth = 1024;
    const boardHeight = 1024;

    const boardItemSize = 100;

    const [playerTImage] = useImage("/player_t.png");
    const [playerCTImage] = useImage("/player_ct.png");
    const [smokePlacedImage] = useImage("/smoke_placed.png");
    const [mollyPlacedImage] = useImage("/molotov_placed.png");
    const [flashPlacedImage] = useImage("/flashbang_placed.png");
    const [grenadePlacedImage] = useImage("/he_placed.png");
    const [showItemMenu, setShowItemMenu] = useState(false);
    const [selectedItemIndex, setSelectedItemIndex] = useState<number | null>(null);
    const [itemMenuPosition, setItemMenuPosition] = useState({ x: 0, y: 0 });
    const stageRef = useRef<any>(null);

    const [isDragging, setIsDragging] = useState(false);
    const getImageForType = (type: string) => {
        switch(type) {
            case "player_t":
                return playerTImage;
            case "player_ct":
                return playerCTImage;
            case "smoke":
                return smokePlacedImage;
            case "molly":
                return mollyPlacedImage;
            case "flashbang":
                return flashPlacedImage;
            case "he":
                return grenadePlacedImage;
            default:
                return undefined;
        }
    };

    useEffect(()=>{
        const handleWindowClick = () => {
            setShowItemMenu(false);
        };

        window.addEventListener("click", handleWindowClick);
        return () => {
            window.removeEventListener("click", handleWindowClick);
        };
    }, []);

    

    const handleWheel = (event: { evt: WheelEvent }) => {
        event.evt.preventDefault();
        const stage = stageRef.current;
        if (stage) {
            const oldScale = stage.scaleX();
            const pointer = stage.getPointerPosition();
            const mousePointTo = {
                x: (pointer.x - stage.x()) / oldScale,
                y: (pointer.y - stage.y()) / oldScale,
            };
            const newScale = event.evt.deltaY > 0 ? oldScale * 1.1 : oldScale / 1.1;
            stage.scale({ x: newScale, y: newScale });
            const newPos = {
                x: pointer.x - mousePointTo.x * newScale,
                y: pointer.y - mousePointTo.y * newScale,
            };
            stage.position(newPos);
            stage.batchDraw();
        }
    }

    return (
        <div className="flex justify-center items-center bg-zinc-900 p-4 rounded-xl" onContextMenu={(e) => e.preventDefault()}>
            <Stage width={boardWidth} height={boardHeight} ref={stageRef} draggable onWheel={handleWheel} style={{ cursor: isDragging ? "grabbing" : "default" }}>
                <Layer>
                    {mapImage && (
                        <KonvaImage
                            image={mapImage}
                            width={boardWidth}
                            height={boardHeight}
                            opacity={0.8}
                        />
                    )}
                </Layer>
                <Layer>
                    {boardItems.map((item, index) => (
                        <KonvaImage
                            key={index}
                            image={getImageForType(item.type)}
                            width={boardItemSize}
                            height={boardItemSize}
                            x={item.x}
                            y={item.y}
                            draggable
                            opacity={isDragging && selectedItemIndex === index ? 0.5 : 1}
                            onDragStart={() => {
                                setIsDragging(true);
                                setSelectedItemIndex(index);
                            }}
                            onDragMove={(e) => {
                                const updatedItems = [...boardItems];
                                updatedItems[index] = {
                                    ...updatedItems[index],
                                    x: e.target.x(),
                                    y: e.target.y()
                                };
                                setBoardItems(updatedItems);
                            }}
                            onDragEnd={(e) => {
                                setIsDragging(false);
                                const updatedItems = [...boardItems];
                                updatedItems[index] = {
                                    ...updatedItems[index],
                                    x: e.target.x(),
                                    y: e.target.y()
                                };
                                setBoardItems(updatedItems);
                            }}
                            onContextMenu={(e)=>{
                                e.evt.preventDefault();
                                const node = e.target;
                                const stage = node.getStage();
                                if (!stage) return;

                                const pos = node.getAbsolutePosition();
                                const scale = node.getAbsoluteScale();
                                const rect = stage.container().getBoundingClientRect();

                                setItemMenuPosition({
                                    x: rect.left + pos.x + (boardItemSize * scale.x) / 2,
                                    y: rect.top + pos.y + (boardItemSize * scale.y) + 4
                                });
                                setSelectedItemIndex(index);
                                setShowItemMenu(true);
                            }}
                        />
                    ))}
                </Layer>
            </Stage>
            {showItemMenu && selectedItemIndex !== null && (
                <div 
                    className="fixed bg-zinc-800 text-white p-2 rounded-md cursor-pointer text-center w-[60px]"
                    style={{ top: itemMenuPosition.y, left: itemMenuPosition.x, zIndex: 1000 }} 
                    onClick={(e) => {
                        e.stopPropagation();
                        removeBoardItem(selectedItemIndex);
                        setShowItemMenu(false);
                    }}
                >
                    Delete
                </div>
            )}
        </div>
    )
}