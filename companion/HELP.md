# Blackbird HDMI Matrix

Controls the Blackbird™ HDMI Matrix 8x8 4K 60Hz HDR (Monoprice 39665) over the network. Other models use other commands and are not supported.

## Configuration

- **Address**: the IP address or hostname of the matrix. To see it on the front panel, press MENU, go down to "5. View IP" and press the right arrow.
- **Model**
- **Polling interval**: how often the state is read, in milliseconds.

## Actions

- **Set Port**: show an input on an output, or on the selected output
- **Select Output**: choose the output that "Selected Output" stands for. This stays in Companion and changes nothing on the matrix.
- **Set Beep** and **Set Power**: on or off

## Feedbacks

- **Selected Output**
- **Output shows an input**
- **Beep Status** and **Power Status**

## Variables

- `outputA` to `outputH`: number of the input shown on that output
- `selectedOutput`: letter of the selected output
- `beep` and `power`: ON or OFF
