import React, { useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { gridRows } from "../utils/layout";

// Direct children are native cards or touch targets. Flex distributes the
// remaining pixels exactly, including at fractional screen densities.
export default function ResponsiveGrid({ children, style, minimum = 100, columns = 3, gap = 8 }) {
    const { width, fontScale } = useWindowDimensions();
    const [measured, setMeasured] = useState(null);
    const cells = React.Children.toArray(children);
    const rows = gridRows(measured ?? width - 64, cells.length, minimum, columns, gap, fontScale);
    let start = 0;
    return (
        <View style={style}>
            <View style={{ gap }} onLayout={e => setMeasured(e.nativeEvent.layout.width)}>
                {rows.map((size, index) => {
                    const items = cells.slice(start, start + size);
                    start += size;
                    return (
                        <View key={index} style={{ flexDirection: "row", gap }}>
                            {items.map(item => React.cloneElement(item, {
                                style: [item.props.style, { flex: 1, minWidth: 0 }],
                            }))}
                        </View>
                    );
                })}
            </View>
        </View>
    );
}
